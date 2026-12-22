import { describe, expect, it } from "vitest";
import { PlayIsland } from "@/components/play/PlayIsland";
import { GIT_CHAPTERS } from "@/content/git-body";
import { splitIslands } from "@/lib/chapterIslands";
import { run, runAll, startRepo } from "@/lib/play/git/commands";
import { checkPasses, describeCheck, evaluate } from "@/lib/play/git/goals";
import { layout } from "@/lib/play/git/layout";
import { tokenize } from "@/lib/play/git/parse";
import { createRepo, describeRepo, headCommit, mergeBase, resolveRef } from "@/lib/play/git/repo";
import { gitScenario, gitScenarios } from "@/lib/play/git/scenarios";
import type { Check, Repo } from "@/lib/play/git/types";

const SPLIT = [
  'git commit -m "Initial commit"',
  'git commit -m "Add header"',
  "git switch -c feature",
  'git commit -m "Add search box"',
  'git commit -m "Style search box"',
  "git switch main",
  'git commit -m "Fix footer link"',
];

function repoAfter(lines: string[]): Repo {
  return runAll(createRepo(), lines);
}

function lastRun(lines: string[], command: string) {
  return run(repoAfter(lines), command);
}

function outputOf(lines: string[], command: string): string[] {
  return lastRun(lines, command).output;
}

const LINE = ['git commit -m "One"', 'git commit -m "Two"', 'git commit -m "Three"'];

describe("reading a command line", () => {
  it("splits on spaces and keeps quoted messages whole", () => {
    expect(tokenize(`git commit -m "Fix the login bug"`)).toEqual({
      ok: true,
      tokens: ["git", "commit", "-m", "Fix the login bug"],
    });
    expect(tokenize("git commit -m 'single quotes'")).toEqual({
      ok: true,
      tokens: ["git", "commit", "-m", "single quotes"],
    });
  });

  it("reads the prime in a copied commit id as part of the id", () => {
    expect(tokenize("git cherry-pick c3' c4''")).toEqual({ ok: true, tokens: ["git", "cherry-pick", "c3'", "c4''"] });
  });

  it("reports a quote that never closes", () => {
    expect(tokenize('git commit -m "oops')).toEqual({
      ok: false,
      error: "bash: unexpected EOF while looking for matching `\"'",
    });
  });
});

describe("git commit", () => {
  it("makes a root commit, then commits that point at the one before", () => {
    const first = run(createRepo(), 'git commit -m "Initial commit"');
    expect(first.output).toEqual(["[main (root-commit) c1] Initial commit"]);
    const second = run(first.repo, 'git commit -m "Add header"');
    expect(second.output).toEqual(["[main c2] Add header"]);
    expect(second.repo.commits.c2.parents).toEqual(["c1"]);
    expect(second.repo.branches.main).toBe("c2");
  });

  it("joins -a and -m and gives a commit without -m a message of its own", () => {
    expect(outputOf(LINE, 'git commit -am "Both flags"')).toEqual(["[main c4] Both flags"]);
    expect(outputOf(LINE, "git commit")).toEqual(["[main c4] Quick commit"]);
  });

  it("commits on a detached HEAD without moving any branch", () => {
    const result = lastRun([...LINE, "git checkout c2"], 'git commit -m "Try"');
    expect(result.output).toEqual(["[detached HEAD c4] Try"]);
    expect(result.repo.branches.main).toBe("c3");
    expect(headCommit(result.repo)).toBe("c4");
  });

  it("replaces the tip with --amend", () => {
    const result = lastRun(LINE, 'git commit --amend -m "Three, fixed"');
    expect(result.output).toEqual(["[main c3'] Three, fixed"]);
    expect(result.repo.commits["c3'"].parents).toEqual(["c2"]);
    expect(result.repo.branches.main).toBe("c3'");
  });

  it("refuses a switch that needs a value and an unknown option", () => {
    expect(outputOf(LINE, "git commit -m")).toEqual(["error: switch `m' requires a value"]);
    expect(outputOf(LINE, "git commit --sign")).toEqual(["error: unknown option `sign'"]);
  });
});

describe("git branch", () => {
  it("creates a branch at HEAD or at a start point, and lists them with the current one starred", () => {
    const repo = repoAfter([...LINE, "git branch feature", "git branch old c1"]);
    expect(repo.branches).toEqual({ main: "c3", feature: "c3", old: "c1" });
    expect(run(repo, "git branch").output).toEqual(["  feature", "* main", "  old"]);
    expect(run(repo, "git branch -v").output).toEqual(["  feature c3 Three", "* main    c3 Three", "  old     c1 One"]);
  });

  it("refuses a name that exists, a bad name and a bad start point", () => {
    expect(outputOf([...LINE, "git branch feature"], "git branch feature")).toEqual([
      "fatal: a branch named 'feature' already exists",
    ]);
    expect(outputOf(LINE, "git branch my..branch")).toEqual(["fatal: 'my..branch' is not a valid branch name"]);
    expect(outputOf(LINE, "git branch x nowhere")).toEqual(["fatal: not a valid object name: 'nowhere'"]);
    expect(outputOf([], "git branch feature")).toEqual(["fatal: not a valid object name: 'main'"]);
  });

  it("deletes a merged branch, guards an unmerged one and lets -D force it", () => {
    expect(outputOf([...LINE, "git branch done c2"], "git branch -d done")).toEqual(["Deleted branch done (was c2)."]);
    const unmerged = [...LINE, "git switch -c side", 'git commit -m "Side"', "git switch main"];
    expect(outputOf(unmerged, "git branch -d side")).toEqual([
      "error: the branch 'side' is not fully merged",
      "hint: If you are sure you want to delete it, run 'git branch -D side'",
    ]);
    expect(lastRun(unmerged, "git branch -D side").repo.branches).toEqual({ main: "c3" });
    expect(outputOf(LINE, "git branch -d main")).toEqual([
      "error: cannot delete branch 'main' used by worktree at '/sandbox'",
    ]);
    expect(outputOf(LINE, "git branch -d ghost")).toEqual(["error: branch 'ghost' not found"]);
  });

  it("moves a branch with -f and renames with -m", () => {
    expect(lastRun([...LINE, "git branch side"], "git branch -f side HEAD~2").repo.branches.side).toBe("c1");
    const renamed = lastRun(LINE, "git branch -m trunk").repo;
    expect(renamed.branches).toEqual({ trunk: "c3" });
    expect(renamed.head).toEqual({ kind: "branch", name: "trunk" });
  });
});

describe("git switch and git checkout", () => {
  it("switches branches and says so, or says you are already there", () => {
    const lines = [...LINE, "git branch feature"];
    expect(outputOf(lines, "git switch feature")).toEqual(["Switched to branch 'feature'"]);
    expect(outputOf(lines, "git switch main")).toEqual(["Already on 'main'"]);
    expect(outputOf(lines, "git checkout feature")).toEqual(["Switched to branch 'feature'"]);
  });

  it("creates and switches in one step", () => {
    const result = lastRun(LINE, "git switch -c feature HEAD~1");
    expect(result.output).toEqual(["Switched to a new branch 'feature'"]);
    expect(result.repo.branches.feature).toBe("c2");
    expect(result.repo.head).toEqual({ kind: "branch", name: "feature" });
    expect(outputOf(LINE, "git checkout -b main")).toEqual(["fatal: a branch named 'main' already exists"]);
  });

  it("will not let switch detach HEAD by accident", () => {
    expect(outputOf(LINE, "git switch c2")).toEqual([
      "fatal: a branch is expected, got commit 'c2'",
      "hint: If you want to detach HEAD at the commit, try again with the --detach option.",
    ]);
    expect(outputOf(LINE, "git switch nope")).toEqual(["fatal: invalid reference: nope"]);
    const detached = lastRun(LINE, "git switch --detach HEAD~1");
    expect(detached.output).toEqual(["HEAD is now at c2 Two"]);
    expect(detached.repo.head).toMatchObject({ kind: "detached", commit: "c2" });
  });

  it("detaches HEAD on checkout of a commit, with Git's advice", () => {
    const result = lastRun(LINE, "git checkout c1");
    expect(result.output[0]).toBe("Note: switching to 'c1'.");
    expect(result.output[2]).toMatch(/^You are in 'detached HEAD' state\. You can look around/);
    expect(result.output.at(-1)).toBe("HEAD is now at c1 One");
    expect(outputOf(LINE, "git checkout nowhere")).toEqual([
      "error: pathspec 'nowhere' did not match any file(s) known to git",
    ]);
  });

  it("warns about commits left behind when HEAD leaves a detached commit", () => {
    const output = outputOf([...LINE, "git checkout c1", 'git commit -m "Lost idea"'], "git switch main");
    expect(output[0]).toBe("Warning: you are leaving 1 commit behind, not connected to any of your branches:");
    expect(output).toContain("  c4 Lost idea");
    expect(output).toContain(" git branch <new-branch-name> c4");
    expect(output.at(-1)).toBe("Switched to branch 'main'");
    expect(outputOf([...LINE, "git checkout c1"], "git checkout c2")).toEqual([
      "Previous HEAD position was c1 One",
      "HEAD is now at c2 Two",
    ]);
  });

  it("goes back to the previous branch with a dash", () => {
    const result = lastRun([...LINE, "git switch -c feature", "git switch main"], "git switch -");
    expect(result.repo.head).toEqual({ kind: "branch", name: "feature" });
  });
});

describe("git merge", () => {
  it("fast-forwards when the current branch has nothing new", () => {
    const lines = [...LINE, "git switch -c feature", 'git commit -m "Four"', "git switch main"];
    const result = lastRun(lines, "git merge feature");
    expect(result.output).toEqual(["Updating c3..c4", "Fast-forward"]);
    expect(result.repo.branches.main).toBe("c4");
    expect(Object.keys(result.repo.commits)).toHaveLength(4);
  });

  it("says when there is nothing to merge", () => {
    expect(outputOf([...LINE, "git branch old c1"], "git merge old")).toEqual(["Already up to date."]);
  });

  it("makes a merge commit with two parents when both sides moved", () => {
    const result = lastRun(SPLIT, "git merge feature");
    expect(result.output).toEqual(["Merge made by the 'ort' strategy."]);
    const tip = result.repo.commits[result.repo.branches.main];
    expect(tip.parents).toEqual(["c5", "c4"]);
    expect(tip.message).toBe("Merge branch 'feature'");
  });

  it("names the receiving branch unless it is main, as Git does", () => {
    const lines = [...SPLIT, "git switch feature"];
    const repo = lastRun(lines, "git merge main").repo;
    expect(repo.commits[repo.branches.feature].message).toBe("Merge branch 'main' into feature");
  });

  it("forces a merge commit with --no-ff and refuses one with --ff-only", () => {
    const lines = [...LINE, "git switch -c feature", 'git commit -m "Four"', "git switch main"];
    const forced = lastRun(lines, "git merge --no-ff feature").repo;
    expect(forced.commits[forced.branches.main].parents).toEqual(["c3", "c4"]);
    expect(outputOf(SPLIT, "git merge --ff-only feature")).toEqual(["fatal: Not possible to fast-forward, aborting."]);
    expect(outputOf(SPLIT, "git merge nothing")).toEqual(["merge: nothing - not something we can merge"]);
  });
});

describe("git rebase", () => {
  it("replays the commits after the merge base as copies and moves the branch", () => {
    const result = lastRun([...SPLIT, "git switch feature"], "git rebase main");
    expect(result.output).toEqual(["Successfully rebased and updated refs/heads/feature."]);
    const repo = result.repo;
    expect(repo.branches.feature).toBe("c4'");
    expect(repo.commits["c4'"].parents).toEqual(["c3'"]);
    expect(repo.commits["c3'"].parents).toEqual(["c5"]);
    expect(repo.commits["c3'"].message).toBe("Add search box");
    expect(repo.commits.c3.parents).toEqual(["c2"]);
  });

  it("rebases a named branch without switching first", () => {
    const repo = lastRun(SPLIT, "git rebase main feature").repo;
    expect(repo.head).toEqual({ kind: "branch", name: "feature" });
    expect(repo.branches.feature).toBe("c4'");
  });

  it("says a branch already on top is up to date, and fast-forwards one that is behind", () => {
    const lines = [...LINE, "git switch -c feature", 'git commit -m "Four"'];
    expect(outputOf(lines, "git rebase main")).toEqual(["Current branch feature is up to date."]);
    const behind = lastRun([...lines, "git switch main"], "git rebase feature");
    expect(behind.repo.branches.main).toBe("c4");
  });

  it("skips a commit whose change is already upstream", () => {
    const lines = [...SPLIT, "git cherry-pick c3", "git switch feature"];
    const result = lastRun(lines, "git rebase main");
    expect(result.output[0]).toBe("warning: skipped previously applied commit c3");
    expect(result.repo.commits[result.repo.branches.feature].parents).toEqual(["c3'"]);
    expect(result.repo.branches.feature).toBe("c4'");
  });

  it("replays onto a new base with --onto", () => {
    const lines = [...LINE, "git switch -c a", 'git commit -m "A1"', "git switch -c b", 'git commit -m "B1"'];
    const repo = lastRun(lines, "git rebase --onto main a").repo;
    expect(repo.commits[repo.branches.b].parents).toEqual(["c3"]);
    expect(repo.commits[repo.branches.b].message).toBe("B1");
    expect(outputOf(lines, "git rebase nowhere")).toEqual(["fatal: invalid upstream 'nowhere'"]);
  });
});

describe("git reset", () => {
  it("moves the branch back; --hard reports where HEAD is now", () => {
    const hard = lastRun(LINE, "git reset --hard HEAD~2");
    expect(hard.output).toEqual(["HEAD is now at c1 One"]);
    expect(hard.repo.branches.main).toBe("c1");
    const soft = lastRun(LINE, "git reset --soft HEAD^");
    expect(soft.output).toEqual([]);
    expect(soft.repo.branches.main).toBe("c2");
  });

  it("keeps the old commits in the repository, unreachable", () => {
    const repo = lastRun(LINE, "git reset --hard c1").repo;
    expect(Object.keys(repo.commits)).toEqual(["c1", "c2", "c3"]);
    expect(
      layout(repo)
        .nodes.filter((node) => !node.reachable)
        .map((node) => node.id)
    ).toEqual(["c2", "c3"]);
  });

  it("explains a reference it cannot find", () => {
    expect(outputOf(LINE, "git reset --hard HEAD~9")).toEqual([
      "fatal: ambiguous argument 'HEAD~9': unknown revision or path not in the working tree.",
    ]);
  });
});

describe("git revert", () => {
  it("adds a new commit that undoes an old one", () => {
    const result = lastRun(LINE, "git revert HEAD~1");
    expect(result.output).toEqual(['[main c4] Revert "Two"']);
    expect(result.repo.commits.c4.parents).toEqual(["c3"]);
    expect(result.repo.commits.c4.message).toBe('Revert "Two"\n\nThis reverts commit c2.');
  });

  it("reapplies when a revert is reverted, as Git 2.43 and later word it", () => {
    expect(outputOf([...LINE, "git revert HEAD"], "git revert HEAD")).toEqual(['[main c5] Reapply "Three"']);
  });

  it("asks which parent to keep before reverting a merge", () => {
    const merged = [...SPLIT, "git merge feature"];
    expect(outputOf(merged, "git revert HEAD")).toEqual([
      "error: commit c6 is a merge but no -m option was given.",
      "fatal: revert failed",
    ]);
    expect(outputOf(merged, "git revert -m 1 HEAD")).toEqual(["[main c7] Revert \"Merge branch 'feature'\""]);
    expect(outputOf(merged, "git revert nope")).toEqual(["fatal: bad revision 'nope'"]);
  });
});

describe("git cherry-pick", () => {
  it("copies one commit onto HEAD and keeps its message", () => {
    const result = lastRun(SPLIT, "git cherry-pick feature~1");
    expect(result.output).toEqual(["[main c3'] Add search box"]);
    expect(result.repo.commits["c3'"].parents).toEqual(["c5"]);
  });

  it("refuses to copy a change that is already in HEAD's history", () => {
    expect(outputOf(LINE, "git cherry-pick c2")).toEqual([
      "The previous cherry-pick is now empty, possibly due to conflict resolution.",
      "hint: c2 is already in the history of HEAD, so there is nothing new to copy.",
    ]);
  });
});

describe("git log, status, tag and rev-parse", () => {
  it("prints the history newest first with branch and tag decorations", () => {
    const lines = [...SPLIT, "git tag v1 c2"];
    expect(outputOf(lines, "git log --oneline --all")).toEqual([
      "c5 (HEAD -> main) Fix footer link",
      "c4 (feature) Style search box",
      "c3 Add search box",
      "c2 (tag: v1) Add header",
      "c1 Initial commit",
    ]);
  });

  it("follows only first parents with --first-parent and limits with -n", () => {
    const merged = [...SPLIT, "git merge feature"];
    expect(outputOf(merged, "git log --oneline --first-parent")).toEqual([
      "c6 (HEAD -> main) Merge branch 'feature'",
      "c5 Fix footer link",
      "c2 Add header",
      "c1 Initial commit",
    ]);
    expect(outputOf(merged, "git log --oneline -2")).toEqual([
      "c6 (HEAD -> main) Merge branch 'feature'",
      "c5 Fix footer link",
    ]);
    expect(outputOf(merged, "git log --oneline main..feature")).toEqual([]);
    expect(outputOf(SPLIT, "git log --oneline main..feature")).toEqual([
      "c4 (feature) Style search box",
      "c3 Add search box",
    ]);
  });

  it("prints the long form with a Merge line", () => {
    expect(outputOf([...SPLIT, "git merge feature"], "git log -n 1")).toEqual([
      "commit c6 (HEAD -> main)",
      "Merge: c5 c4",
      "",
      "    Merge branch 'feature'",
    ]);
  });

  it("refuses log before the first commit", () => {
    expect(outputOf([], "git log")).toEqual(["fatal: your current branch 'main' does not have any commits yet"]);
  });

  it("reports the branch, a detached HEAD and an empty repository in status", () => {
    expect(outputOf(LINE, "git status")).toEqual(["On branch main", "nothing to commit, working tree clean"]);
    expect(outputOf([...LINE, "git checkout c2"], "git status")[0]).toBe("HEAD detached at c2");
    expect(outputOf([...LINE, "git checkout c2", "git commit"], "git status")[0]).toBe("HEAD detached from c2");
    expect(outputOf([], "git status")).toContain("No commits yet");
  });

  it("creates, lists and deletes tags", () => {
    const tagged = repoAfter([...LINE, "git tag v1.0 c2", "git tag v2.0"]);
    expect(tagged.tags).toEqual({ "v1.0": "c2", "v2.0": "c3" });
    expect(run(tagged, "git tag").output).toEqual(["v1.0", "v2.0"]);
    expect(run(tagged, "git tag v1.0").output).toEqual(["fatal: tag 'v1.0' already exists"]);
    expect(run(tagged, "git tag -d v1.0").output).toEqual(["Deleted tag 'v1.0' (was c2)"]);
    expect(run(tagged, "git tag v3 nowhere").output).toEqual(["fatal: Failed to resolve 'nowhere' as a valid ref."]);
  });

  it("resolves relative references", () => {
    const merged = repoAfter([...SPLIT, "git merge feature"]);
    expect(resolveRef(merged, "HEAD")).toBe("c6");
    expect(resolveRef(merged, "HEAD~1")).toBe("c5");
    expect(resolveRef(merged, "HEAD^")).toBe("c5");
    expect(resolveRef(merged, "HEAD^2")).toBe("c4");
    expect(resolveRef(merged, "HEAD^2~1")).toBe("c3");
    expect(resolveRef(merged, "main~3")).toBe("c1");
    expect(resolveRef(merged, "main~4")).toBeNull();
    expect(resolveRef(merged, "@")).toBe("c6");
    expect(run(merged, "git rev-parse HEAD~2 feature").output).toEqual(["c2", "c4"]);
    expect(mergeBase(merged, "c5", "c4")).toBe("c2");
  });
});

describe("commands this sandbox does not run", () => {
  it("suggests the closest git command for a typo", () => {
    expect(outputOf(LINE, "git comit")).toEqual([
      "git: 'comit' is not a git command. See 'git --help'.",
      "",
      "The most similar command is",
      "\tcommit",
    ]);
  });

  it("says plainly which real commands are out of scope", () => {
    const result = lastRun(LINE, "git push");
    expect(result.ok).toBe(false);
    expect(result.output[0]).toMatch(/does not simulate 'git push'/);
  });

  it("answers a command that is not git", () => {
    expect(outputOf(LINE, "ls -la")[0]).toBe("ls: command not found");
    expect(outputOf(LINE, "commit")[1]).toBe("Did you mean 'git commit'?");
  });

  it("leaves the repository untouched when a command fails", () => {
    const repo = repoAfter(LINE);
    const result = run(repo, "git merge nowhere");
    expect(result.ok).toBe(false);
    expect(result.repo).toBe(repo);
  });

  it("lists what it knows on help", () => {
    expect(run(createRepo(), "help").output[0]).toBe("Commands this sandbox understands:");
  });
});

describe("goals", () => {
  const merged = repoAfter([...SPLIT, "git merge feature"]);
  const split = repoAfter(SPLIT);
  const passes = (repo: Repo, check: Check) => checkPasses(repo, check);

  it("checks where HEAD is", () => {
    expect(passes(merged, { kind: "head-on", branch: "main" })).toBe(true);
    expect(passes(merged, { kind: "head-on", branch: "feature" })).toBe(false);
    expect(passes(merged, { kind: "detached" })).toBe(false);
    expect(passes(repoAfter([...LINE, "git checkout c1"]), { kind: "detached" })).toBe(true);
  });

  it("checks commits, merges and straight history", () => {
    expect(passes(merged, { kind: "merge-commit", ref: "main" })).toBe(true);
    expect(passes(split, { kind: "merge-commit", ref: "main" })).toBe(false);
    expect(passes(merged, { kind: "linear", ref: "main" })).toBe(false);
    expect(passes(merged, { kind: "linear", ref: "feature" })).toBe(true);
    expect(passes(merged, { kind: "same-commit", a: "main", b: "HEAD" })).toBe(true);
    expect(passes(merged, { kind: "same-commit", a: "main", b: "feature" })).toBe(false);
    expect(passes(merged, { kind: "same-commit", a: "ghost", b: "ghost" })).toBe(false);
  });

  it("checks messages in a branch's history", () => {
    expect(passes(merged, { kind: "contains", ref: "main", message: "Add search box" })).toBe(true);
    expect(passes(split, { kind: "contains", ref: "main", message: "Add search box" })).toBe(false);
    expect(passes(split, { kind: "lacks", ref: "main", message: "Add search box" })).toBe(true);
    expect(passes(split, { kind: "lacks", ref: "ghost", message: "Add search box" })).toBe(false);
  });

  it("checks branches, counts, divergence, parents and descent", () => {
    expect(passes(split, { kind: "branch-exists", name: "feature" })).toBe(true);
    expect(passes(split, { kind: "branch-exists", name: "constructor" })).toBe(false);
    expect(passes(split, { kind: "count", ref: "feature", min: 4 })).toBe(true);
    expect(passes(split, { kind: "count", ref: "feature", min: 5 })).toBe(false);
    expect(passes(split, { kind: "diverged", a: "main", b: "feature" })).toBe(true);
    expect(passes(merged, { kind: "diverged", a: "main", b: "feature" })).toBe(false);
    expect(passes(split, { kind: "parent", ref: "feature", parent: "c3" })).toBe(true);
    expect(passes(split, { kind: "descends", ref: "feature", from: "c2" })).toBe(true);
    expect(passes(split, { kind: "descends", ref: "c2", from: "c2" })).toBe(false);
  });

  it("describes every check in words, or uses the scenario's own label", () => {
    expect(describeCheck({ kind: "head-on", branch: "main" })).toBe("HEAD is on main");
    expect(describeCheck({ kind: "linear", ref: "main", label: "no merges" })).toBe("no merges");
    const { results, passed } = evaluate(merged, [{ kind: "head-on", branch: "main" }, { kind: "detached" }]);
    expect(results).toEqual([
      { label: "HEAD is on main", passed: true },
      { label: "HEAD is detached", passed: false },
    ]);
    expect(passed).toBe(false);
    expect(evaluate(merged, []).passed).toBe(false);
  });
});

describe("the graph layout", () => {
  const shapes = {
    split: SPLIT,
    merged: [...SPLIT, "git merge feature"],
    rebased: [...SPLIT, "git rebase main feature"],
    three: [...SPLIT, "git switch -c hotfix c1", 'git commit -m "Hotfix"', "git tag v1"],
    reset: [...LINE, "git reset --hard c1", 'git commit -m "Again"'],
  };

  it.each(Object.entries(shapes))("%s: puts every commit in its own column, in time order", (_name, lines) => {
    const repo = repoAfter(lines);
    const graph = layout(repo);
    const order = Object.values(repo.commits)
      .sort((a, b) => a.order - b.order)
      .map((commit) => commit.id);
    expect(graph.nodes.map((node) => node.id)).toEqual(order);
    expect(graph.nodes.map((node) => node.column)).toEqual(order.map((_, index) => index));
  });

  it.each(Object.entries(shapes))("%s: keeps branches in lanes that never overlap", (_name, lines) => {
    const graph = layout(repoAfter(lines));
    const spans = new Map<number, [number, number][]>();
    for (const node of graph.nodes) {
      const lane = spans.get(node.lane) ?? [];
      lane.push([node.column, node.column]);
      spans.set(node.lane, lane);
    }
    for (const edge of graph.edges) {
      for (const [from, to] of edge.points.slice(1).map((point, index) => [edge.points[index], point] as const)) {
        if (from.lane !== to.lane) continue;
        for (const node of graph.nodes) {
          const between = node.column > from.column && node.column < to.column;
          expect(between && node.lane === from.lane, `${edge.from}->${edge.to} runs through ${node.id}`).toBe(false);
        }
      }
    }
    expect(graph.lanes).toBe(new Set(graph.nodes.map((node) => node.lane)).size);
  });

  it.each(Object.entries(shapes))("%s: draws one edge per parent, from the parent to the child", (_name, lines) => {
    const repo = repoAfter(lines);
    const graph = layout(repo);
    const expected = Object.values(repo.commits).flatMap((commit) =>
      commit.parents.map((parent, index) => `${parent}->${commit.id}${index ? " merge" : ""}`)
    );
    expect(graph.edges.map((edge) => `${edge.from}->${edge.to}${edge.merge ? " merge" : ""}`).sort()).toEqual(
      expected.sort()
    );
    const at = new Map(graph.nodes.map((node) => [node.id, node]));
    for (const edge of graph.edges) {
      expect(edge.points[0]).toEqual({ column: at.get(edge.from)!.column, lane: at.get(edge.from)!.lane });
      expect(edge.points.at(-1)).toEqual({ column: at.get(edge.to)!.column, lane: at.get(edge.to)!.lane });
    }
  });

  it("keeps main on the top lane and puts a split branch on its own", () => {
    const graph = layout(repoAfter(SPLIT));
    const lane = (id: string) => graph.nodes.find((node) => node.id === id)!.lane;
    expect(["c1", "c2", "c5"].map(lane)).toEqual([0, 0, 0]);
    expect(lane("c3")).toBe(1);
    expect(lane("c4")).toBe(1);
    expect(graph.nodes.find((node) => node.id === "c5")).toMatchObject({ head: true, branches: ["main"] });
    expect(graph).toMatchObject({ current: "main", detached: false, lanes: 2 });
  });

  it("marks HEAD, tags and commits that nothing reaches", () => {
    const graph = layout(repoAfter([...LINE, "git tag v1 c1", "git checkout c2"]));
    expect(graph.detached).toBe(true);
    expect(graph.nodes.find((node) => node.head)!.id).toBe("c2");
    expect(graph.nodes.find((node) => node.id === "c1")!.tags).toEqual(["v1"]);
  });

  it("is empty for a repository with no commits", () => {
    expect(layout(createRepo())).toMatchObject({ nodes: [], edges: [], columns: 0, lanes: 0 });
    expect(describeRepo(createRepo())).toMatch(/^No commits yet/);
  });

  it("describes the repository in a sentence for screen readers", () => {
    expect(describeRepo(repoAfter(SPLIT))).toBe("5 commits. feature at c4. main at c5. HEAD is on main at c5.");
  });
});

describe("the scenarios", () => {
  it("has at least six, each with a unique git- id and everything the sandbox shows", () => {
    expect(gitScenarios.length).toBeGreaterThanOrEqual(6);
    expect(new Set(gitScenarios.map((scenario) => scenario.id)).size).toBe(gitScenarios.length);
    for (const scenario of gitScenarios) {
      expect(scenario.id).toMatch(/^git-[a-z-]+$/);
      expect(scenario.title.length).toBeGreaterThan(3);
      expect(scenario.task.length).toBeGreaterThan(20);
      expect(scenario.hint.length).toBeGreaterThan(10);
      expect(scenario.hint).not.toContain("\n");
      expect(scenario.checks.length).toBeGreaterThan(1);
      expect(scenario.solution.length).toBeGreaterThan(0);
    }
  });

  it.each(gitScenarios.map((scenario) => [scenario.id, scenario] as const))(
    "%s: its setup runs cleanly and does not already pass",
    (_id, scenario) => {
      const start = startRepo(scenario.setup);
      expect(evaluate(start, scenario.checks).passed).toBe(false);
    }
  );

  it.each(gitScenarios.map((scenario) => [scenario.id, scenario] as const))(
    "%s: its solution, typed command by command, passes every check",
    (_id, scenario) => {
      let repo = startRepo(scenario.setup);
      for (const command of scenario.solution) {
        const result = run(repo, command);
        expect(result.ok, `${command}: ${result.output.join(" / ")}`).toBe(true);
        repo = result.repo;
      }
      expect(evaluate(repo, scenario.checks).results.filter((result) => !result.passed)).toEqual([]);
    }
  );

  it("teaches the difference: merging fails the rebase goal and resetting fails the revert goal", () => {
    const rebase = gitScenario("git-rebase")!;
    expect(evaluate(runAll(startRepo(rebase.setup), ["git merge feature"]), rebase.checks).passed).toBe(false);
    const revert = gitScenario("git-revert")!;
    expect(evaluate(runAll(startRepo(revert.setup), ["git reset --hard HEAD~2"]), revert.checks).passed).toBe(false);
  });

  it("returns null for an unknown id and for names every object has", () => {
    expect(gitScenario("git-nope")).toBeNull();
    expect(gitScenario("constructor")).toBeNull();
  });
});

describe("the play island", () => {
  it("renders the sandbox with the scenario as its prop", async () => {
    const shown = JSON.stringify(await PlayIsland({ id: "git-merge" }));
    expect(shown).toContain('"scenario"');
    expect(shown).toContain(`"title":${JSON.stringify(gitScenario("git-merge")!.title)}`);
    expect(shown).toContain('"solution"');
  });

  it("falls through to the no-player message for an unknown git id", async () => {
    const shown = JSON.stringify(await PlayIsland({ id: "git-unknown" }));
    expect(shown).toContain("There is no step-by-step player for this part of the chapter.");
    expect(shown).not.toContain('"scenario"');
  });
});

describe("the Git chapters", () => {
  const embedded = GIT_CHAPTERS.flatMap((chapter) =>
    (splitIslands(chapter.body) ?? []).flatMap((segment) =>
      segment.kind === "island" ? [{ chapter: chapter.id, id: segment.id }] : []
    )
  );

  it("embed sandboxes that exist, each once", () => {
    expect(embedded.length).toBeGreaterThan(0);
    expect(new Set(embedded.map((entry) => entry.id)).size).toBe(embedded.length);
    for (const { id } of embedded) expect(gitScenario(id), id).not.toBeNull();
  });

  it("place each sandbox right after a paragraph", () => {
    for (const chapter of GIT_CHAPTERS) {
      for (const match of chapter.body.matchAll(/<div data-play="(git-[a-z-]+)"><\/div>/g)) {
        expect(chapter.body.slice(0, match.index).trimEnd(), match[1]).toMatch(/<\/p>$/);
      }
    }
  });
});
