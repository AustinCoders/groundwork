import type { Scenario } from "./types";

const SPLIT = [
  'git commit -m "Initial commit"',
  'git commit -m "Add header"',
  "git switch -c feature",
  'git commit -m "Add search box"',
  'git commit -m "Style search box"',
  "git switch main",
  'git commit -m "Fix footer link"',
];

export const gitScenarios: Scenario[] = [
  {
    id: "git-first-commits",
    title: "Your first commits",
    setup: [],
    task: "This repository is empty. Make two commits on main, then create a branch called feature and switch to it.",
    checks: [
      { kind: "count", ref: "main", min: 2, label: "main has at least two commits" },
      { kind: "branch-exists", name: "feature" },
      { kind: "head-on", branch: "feature" },
    ],
    hint: 'Run git commit -m "..." twice, then git switch -c feature.',
    solution: ['git commit -m "Add README"', 'git commit -m "Add home page"', "git switch -c feature"],
  },
  {
    id: "git-branches",
    title: "Branches that split",
    setup: ['git commit -m "Initial commit"', 'git commit -m "Add header"'],
    task: "Create a branch called bugfix, switch to it and commit a fix. Then switch back to main and commit there too, so the two branches split apart.",
    checks: [
      { kind: "branch-exists", name: "bugfix" },
      { kind: "diverged", a: "main", b: "bugfix" },
      { kind: "head-on", branch: "main" },
    ],
    hint: "git switch -c bugfix, commit, git switch main, then commit again.",
    solution: [
      "git switch -c bugfix",
      'git commit -m "Fix typo in header"',
      "git switch main",
      'git commit -m "Add footer"',
    ],
  },
  {
    id: "git-fast-forward",
    title: "A fast-forward merge",
    setup: [
      'git commit -m "Initial commit"',
      "git switch -c feature",
      'git commit -m "Add search box"',
      'git commit -m "Style search box"',
      "git switch main",
    ],
    task: "feature is two commits ahead of main, and main has not moved since feature began. Bring main up to date with feature without making a merge commit.",
    checks: [
      { kind: "head-on", branch: "main" },
      { kind: "same-commit", a: "main", b: "feature", label: "main and feature point at the same commit" },
      { kind: "linear", ref: "main" },
    ],
    hint: "From main, run git merge feature: when main has nothing new, Git only slides it forward.",
    solution: ["git merge feature"],
  },
  {
    id: "git-merge",
    title: "Merge two lines of work",
    setup: SPLIT,
    task: "main and feature have both moved on since they split. Merge feature into main so that main keeps every commit from both sides.",
    checks: [
      { kind: "head-on", branch: "main" },
      { kind: "merge-commit", ref: "main", label: "main ends in a merge commit" },
      { kind: "contains", ref: "main", message: "Style search box" },
      { kind: "contains", ref: "main", message: "Fix footer link" },
    ],
    hint: "Stand on the branch that receives the work (main), then run git merge feature.",
    solution: ["git merge feature"],
  },
  {
    id: "git-rebase",
    title: "Rebase instead of merge",
    setup: SPLIT,
    task: "The same split, but this team wants a straight history. Replay feature on top of main, then fast-forward main to it, with no merge commit.",
    checks: [
      { kind: "head-on", branch: "main" },
      { kind: "same-commit", a: "main", b: "feature", label: "main and feature point at the same commit" },
      { kind: "linear", ref: "main" },
      { kind: "contains", ref: "main", message: "Style search box" },
      { kind: "contains", ref: "main", message: "Fix footer link" },
    ],
    hint: "git switch feature, git rebase main, then git switch main and git merge feature.",
    solution: ["git switch feature", "git rebase main", "git switch main", "git merge feature"],
  },
  {
    id: "git-reset",
    title: "Reset a local mistake",
    setup: [
      'git commit -m "Initial commit"',
      'git commit -m "Add login form"',
      'git commit -m "WIP: broken experiment"',
      'git commit -m "WIP: still broken"',
    ],
    task: "The last two commits on main are broken experiments that you never pushed. Move main back so they are gone from its history, as if they never happened.",
    checks: [
      { kind: "head-on", branch: "main" },
      { kind: "lacks", ref: "main", message: "WIP: broken experiment" },
      { kind: "lacks", ref: "main", message: "WIP: still broken" },
      { kind: "contains", ref: "main", message: "Add login form" },
    ],
    hint: "git reset --hard HEAD~2 moves main back by two commits.",
    solution: ["git reset --hard HEAD~2"],
  },
  {
    id: "git-revert",
    title: "Revert a shared commit",
    setup: [
      'git commit -m "Initial commit"',
      'git commit -m "Add login form"',
      'git commit -m "Change button colour"',
      'git commit -m "Add logout link"',
    ],
    task: "Change button colour (c3) is already on the shared main, and teammates have built on it. Undo it without rewriting history: keep every commit and add one that reverses it.",
    checks: [
      { kind: "head-on", branch: "main" },
      {
        kind: "contains",
        ref: "main",
        message: 'Revert "Change button colour"',
        label: "main has a new commit that reverts c3",
      },
      { kind: "contains", ref: "main", message: "Change button colour", label: "main still holds the original c3" },
      { kind: "descends", ref: "main", from: "c4", label: "main still builds on c4, so no history was rewritten" },
    ],
    hint: "git revert c3 (or HEAD~1) adds a new commit that undoes c3.",
    solution: ["git revert HEAD~1"],
  },
  {
    id: "git-cherry-pick",
    title: "Cherry-pick one fix",
    setup: [
      'git commit -m "Initial commit"',
      'git commit -m "Add dashboard"',
      "git switch -c feature",
      'git commit -m "Add charts"',
      'git commit -m "Fix date bug"',
      'git commit -m "Add export"',
    ],
    task: "main needs the date fix today, but charts and export are not ready. Copy only Fix date bug (c4) onto main.",
    checks: [
      { kind: "head-on", branch: "main" },
      { kind: "contains", ref: "main", message: "Fix date bug" },
      { kind: "lacks", ref: "main", message: "Add charts" },
      { kind: "lacks", ref: "main", message: "Add export" },
    ],
    hint: "Switch to main, then git cherry-pick the commit that holds the fix.",
    solution: ["git switch main", "git cherry-pick c4"],
  },
  {
    id: "git-detached",
    title: "Detached HEAD",
    setup: [
      'git commit -m "Initial commit"',
      'git commit -m "Add header"',
      'git commit -m "Add footer"',
      'git commit -m "Add sidebar"',
    ],
    task: "Check out commit c2 itself to try an idea from there; HEAD detaches. Commit the experiment, then keep it safe on a new branch called experiment. main stays where it is.",
    checks: [
      { kind: "head-on", branch: "experiment" },
      { kind: "parent", ref: "experiment", parent: "c2", label: "experiment is a new commit on top of c2" },
      { kind: "same-commit", a: "main", b: "c4", label: "main still points at c4" },
    ],
    hint: "git checkout c2, commit, then git switch -c experiment.",
    solution: ["git checkout c2", 'git commit -m "Try a new layout"', "git switch -c experiment"],
  },
  {
    id: "git-tag-release",
    title: "Tag a release and look at it",
    setup: ['git commit -m "Initial commit"', 'git commit -m "Add login"', 'git commit -m "Add profile page"'],
    task: "c2 shipped as version 1.0. Tag it v1.0, then check out the tag to look at the release as it was.",
    checks: [
      { kind: "same-commit", a: "v1.0", b: "c2", label: "the tag v1.0 points at c2" },
      { kind: "detached" },
      { kind: "same-commit", a: "HEAD", b: "v1.0", label: "HEAD is at v1.0" },
    ],
    hint: "git tag v1.0 c2, then git checkout v1.0.",
    solution: ["git tag v1.0 c2", "git checkout v1.0"],
  },
];

const byId = new Map(gitScenarios.map((scenario) => [scenario.id, scenario]));

export function gitScenario(id: string): Scenario | null {
  return byId.get(id) ?? null;
}
