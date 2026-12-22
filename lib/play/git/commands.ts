import { GitError, editDistance, parseOptions, tokenize } from "./parse";
import {
  addCommit,
  ancestors,
  createRepo,
  byNewest,
  currentBranch,
  decorations,
  firstParents,
  headCommit,
  isAncestor,
  moveHead,
  oneline,
  owns,
  reachable,
  refKind,
  resolveRef,
  subject,
  validRefName,
} from "./repo";
import type { Repo, RunResult } from "./types";

type Outcome = { repo: Repo; output: string[] };
type Handler = (repo: Repo, args: string[]) => Outcome;

const WORKTREE = "/sandbox";
const QUICK_MESSAGE = "Quick commit";

function done(repo: Repo, output: string[] = []): Outcome {
  return { repo, output };
}

function requireHead(repo: Repo): string {
  const head = headCommit(repo);
  if (head === null) {
    throw new GitError([`fatal: your current branch '${currentBranch(repo)}' does not have any commits yet`]);
  }
  return head;
}

function unknownRevision(spec: string): GitError {
  return new GitError([`fatal: ambiguous argument '${spec}': unknown revision or path not in the working tree.`]);
}

function resolveOr(repo: Repo, spec: string, error: () => GitError): string {
  const id = resolveRef(repo, spec);
  if (id === null) throw error();
  return id;
}

function headIsAt(repo: Repo, id: string): string {
  return `HEAD is now at ${id} ${subject(repo.commits[id])}`;
}

function commitLine(repo: Repo, id: string, root = false): string {
  const where = currentBranch(repo) ?? "detached HEAD";
  return `[${where}${root ? " (root-commit)" : ""} ${id}] ${subject(repo.commits[id])}`;
}

function leftBehind(before: Repo, after: Repo): string[] {
  if (before.head.kind !== "detached") return [];
  const old = before.head.commit;
  const kept = reachable(after);
  if (kept.has(old)) return [`Previous HEAD position was ${old} ${subject(before.commits[old])}`];
  const lost = byNewest(
    before,
    [...ancestors(before, old)].filter((id) => !kept.has(id))
  );
  const count = lost.length === 1 ? "1 commit" : `${lost.length} commits`;
  return [
    `Warning: you are leaving ${count} behind, not connected to any of your branches:`,
    "",
    ...lost.map((id) => `  ${id} ${subject(before.commits[id])}`),
    "",
    "If you want to keep it by creating a new branch, this may be a good time to do so with:",
    "",
    ` git branch <new-branch-name> ${old}`,
    "",
  ];
}

function remember(before: Repo, after: Repo): Repo {
  const previous = before.head.kind === "branch" ? before.head.name : before.head.commit;
  return { ...after, previous };
}

function attach(repo: Repo, name: string): Outcome {
  if (repo.head.kind === "branch" && repo.head.name === name) return done(repo, [`Already on '${name}'`]);
  const after = remember(repo, { ...repo, head: { kind: "branch", name } });
  return done(after, [...leftBehind(repo, after), `Switched to branch '${name}'`]);
}

function detach(repo: Repo, label: string, id: string, advice: boolean): Outcome {
  const after = remember(repo, { ...repo, head: { kind: "detached", commit: id, from: label, fromCommit: id } });
  const note =
    advice && repo.head.kind === "branch"
      ? [
          `Note: switching to '${label}'.`,
          "",
          "You are in 'detached HEAD' state. You can look around, make experimental changes and commit them, and you can discard any commits you make in this state without impacting any branches by switching back to a branch.",
          "",
          "If you want to create a new branch to retain commits you create, you may do so (now or later) by using -c with the switch command. Example:",
          "",
          "  git switch -c <new-branch-name>",
          "",
        ]
      : [];
  return done(after, [...note, ...leftBehind(repo, after), headIsAt(after, id)]);
}

function previousTarget(repo: Repo): string {
  if (repo.previous === null) throw new GitError(["error: no previous branch or commit to switch to"]);
  return repo.previous;
}

function createBranch(
  repo: Repo,
  name: string,
  start: string | undefined,
  force: boolean,
  movingCurrent = false
): Repo {
  if (!validRefName(name)) throw new GitError([`fatal: '${name}' is not a valid branch name`]);
  if (owns(repo.branches, name) && !force) throw new GitError([`fatal: a branch named '${name}' already exists`]);
  if (force && !movingCurrent && currentBranch(repo) === name) {
    throw new GitError([`fatal: cannot force update the branch '${name}' used by worktree at '${WORKTREE}'`]);
  }
  const spec = start ?? "HEAD";
  const id = resolveRef(repo, spec);
  if (id === null) {
    const shown = start ?? currentBranch(repo) ?? "HEAD";
    throw new GitError([`fatal: not a valid object name: '${shown}'`]);
  }
  return { ...repo, branches: { ...repo.branches, [name]: id } };
}

function switchCreate(repo: Repo, name: string, start: string | undefined, force: boolean): Outcome {
  if (start === undefined && headCommit(repo) === null) {
    if (!validRefName(name)) throw new GitError([`fatal: '${name}' is not a valid branch name`]);
    return done({ ...repo, head: { kind: "branch", name } }, [`Switched to a new branch '${name}'`]);
  }
  const existed = owns(repo.branches, name);
  const created = createBranch(repo, name, start, force, true);
  const after = remember(repo, { ...created, head: { kind: "branch", name } });
  const message = existed ? `Switched to and reset branch '${name}'` : `Switched to a new branch '${name}'`;
  return done(after, [...leftBehind(repo, after), message]);
}

function commit(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, {
    flags: {
      "-a": "all",
      "--all": "all",
      "--amend": "amend",
      "--no-edit": "noEdit",
      "--allow-empty": "allowEmpty",
      "-q": "quiet",
      "--quiet": "quiet",
    },
    values: { "-m": "message", "--message": "message" },
  });
  if (options.positionals.length) {
    throw new GitError([`error: pathspec '${options.positionals[0]}' did not match any file(s) known to git`]);
  }
  const typed = options.values.get("message");
  const message = typed ? typed.join("\n\n") : null;
  const head = headCommit(repo);
  if (options.flags.has("amend")) {
    if (head === null) throw new GitError(["fatal: You have nothing to amend."]);
    const old = repo.commits[head];
    const made = addCommit(repo, { parents: old.parents, message: message ?? old.message, copyOf: head });
    const after = moveHead(made.repo, made.id);
    return done(after, [commitLine(after, made.id, old.parents.length === 0)]);
  }
  const made = addCommit(repo, { parents: head === null ? [] : [head], message: message ?? QUICK_MESSAGE });
  const after = moveHead(made.repo, made.id);
  return done(after, [commitLine(after, made.id, head === null)]);
}

function listBranches(repo: Repo, verbose: boolean): string[] {
  const names = Object.keys(repo.branches).sort();
  const width = Math.max(0, ...names.map((name) => name.length));
  const lines: string[] = [];
  if (repo.head.kind === "detached") {
    const where = repo.head.commit === repo.head.fromCommit ? "at" : "from";
    lines.push(`* (HEAD detached ${where} ${repo.head.from})`);
  }
  for (const name of names) {
    const marker = currentBranch(repo) === name ? "* " : "  ";
    const id = repo.branches[name];
    lines.push(verbose ? `${marker}${name.padEnd(width)} ${id} ${subject(repo.commits[id])}` : `${marker}${name}`);
  }
  return lines;
}

function deleteBranches(repo: Repo, names: string[], force: boolean): Outcome {
  if (!names.length) throw new GitError(["fatal: branch name required"]);
  let next = repo;
  const output: string[] = [];
  for (const name of names) {
    if (!owns(next.branches, name)) throw new GitError([`error: branch '${name}' not found`]);
    if (currentBranch(next) === name) {
      throw new GitError([`error: cannot delete branch '${name}' used by worktree at '${WORKTREE}'`]);
    }
    const id = next.branches[name];
    const head = headCommit(next);
    if (!force && (head === null || !isAncestor(next, id, head))) {
      throw new GitError([
        `error: the branch '${name}' is not fully merged`,
        `hint: If you are sure you want to delete it, run 'git branch -D ${name}'`,
      ]);
    }
    const branches = { ...next.branches };
    delete branches[name];
    next = { ...next, branches };
    output.push(`Deleted branch ${name} (was ${id}).`);
  }
  return done(next, output);
}

function renameBranch(repo: Repo, names: string[], force: boolean): Outcome {
  if (!names.length || names.length > 2) throw new GitError(["fatal: branch name required"]);
  const [from, to] = names.length === 2 ? names : [currentBranch(repo) ?? "HEAD", names[0]];
  if (!owns(repo.branches, from)) {
    throw new GitError([`error: refname refs/heads/${from} not found`, "fatal: Branch rename failed"]);
  }
  if (!validRefName(to)) throw new GitError([`fatal: '${to}' is not a valid branch name`]);
  if (owns(repo.branches, to) && !force && to !== from) {
    throw new GitError([`fatal: a branch named '${to}' already exists`]);
  }
  const branches = { ...repo.branches };
  const id = branches[from];
  delete branches[from];
  branches[to] = id;
  const head = currentBranch(repo) === from ? { kind: "branch" as const, name: to } : repo.head;
  return done({ ...repo, branches, head });
}

function branch(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, {
    flags: {
      "-d": "delete",
      "--delete": "delete",
      "-D": "forceDelete",
      "-f": "force",
      "--force": "force",
      "-m": "move",
      "--move": "move",
      "-M": "forceMove",
      "-v": "verbose",
      "-vv": "verbose",
      "--verbose": "verbose",
      "-l": "list",
      "--list": "list",
      "-a": "list",
      "--all": "list",
      "--show-current": "showCurrent",
    },
  });
  const { flags, positionals } = options;
  if (flags.has("delete") || flags.has("forceDelete")) {
    return deleteBranches(repo, positionals, flags.has("forceDelete") || flags.has("force"));
  }
  if (flags.has("move") || flags.has("forceMove")) return renameBranch(repo, positionals, flags.has("forceMove"));
  if (flags.has("showCurrent")) return done(repo, currentBranch(repo) ? [currentBranch(repo)!] : []);
  if (!positionals.length || flags.has("list")) return done(repo, listBranches(repo, flags.has("verbose")));
  if (positionals.length > 2) throw new GitError(["fatal: too many arguments"]);
  return done(createBranch(repo, positionals[0], positionals[1], flags.has("force")));
}

function switchTo(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, {
    flags: {
      "-c": "create",
      "--create": "create",
      "-C": "forceCreate",
      "--force-create": "forceCreate",
      "-d": "detach",
      "--detach": "detach",
      "-f": "discard",
      "--force": "discard",
      "--discard-changes": "discard",
    },
  });
  const { flags, positionals } = options;
  if (flags.has("create") || flags.has("forceCreate")) {
    if (!positionals.length) throw new GitError(["error: switch `c' requires a value"]);
    return switchCreate(repo, positionals[0], positionals[1], flags.has("forceCreate"));
  }
  if (flags.has("detach")) {
    const label = positionals[0] ?? "HEAD";
    const id = resolveOr(repo, label, () => new GitError([`fatal: invalid reference: ${label}`]));
    return detach(repo, label, id, false);
  }
  if (!positionals.length) throw new GitError(["fatal: missing branch or commit argument"]);
  const name = positionals[0] === "-" ? previousTarget(repo) : positionals[0];
  if (owns(repo.branches, name)) return attach(repo, name);
  const kind = refKind(repo, name);
  if (resolveRef(repo, name) !== null) {
    return fail([
      `fatal: a branch is expected, got ${kind === "tag" ? "tag" : "commit"} '${name}'`,
      "hint: If you want to detach HEAD at the commit, try again with the --detach option.",
    ]);
  }
  return fail([`fatal: invalid reference: ${name}`]);
}

function fail(lines: string[]): never {
  throw new GitError(lines);
}

function checkout(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, {
    flags: {
      "-b": "create",
      "-B": "forceCreate",
      "--detach": "detach",
      "-f": "force",
      "--force": "force",
      "-q": "quiet",
      "--quiet": "quiet",
    },
  });
  const { flags, positionals } = options;
  if (flags.has("create") || flags.has("forceCreate")) {
    if (!positionals.length) throw new GitError(["error: switch `b' requires a value"]);
    return switchCreate(repo, positionals[0], positionals[1], flags.has("forceCreate"));
  }
  if (!positionals.length && !flags.has("detach")) return done(repo);
  const typed = positionals[0] ?? "HEAD";
  const name = typed === "-" ? previousTarget(repo) : typed;
  if (!flags.has("detach") && owns(repo.branches, name)) return attach(repo, name);
  const id = resolveRef(repo, name);
  if (id === null) return fail([`error: pathspec '${name}' did not match any file(s) known to git`]);
  return detach(repo, name, id, true);
}

function mergeMessage(repo: Repo, name: string): string {
  const kind = refKind(repo, name);
  const what = kind === "branch" ? `branch '${name}'` : kind === "tag" ? `tag '${name}'` : `commit '${name}'`;
  const into = currentBranch(repo);
  return `Merge ${what}${into && into !== "main" && into !== "master" ? ` into ${into}` : ""}`;
}

function merge(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, {
    flags: {
      "--no-ff": "noFF",
      "--ff": "ff",
      "--ff-only": "ffOnly",
      "--abort": "abort",
      "--continue": "abort",
      "--no-edit": "noEdit",
      "--edit": "noEdit",
      "--squash": "squash",
    },
    values: { "-m": "message" },
  });
  const { flags, positionals } = options;
  if (flags.has("abort")) return fail(["fatal: There is no merge to abort (MERGE_HEAD missing)."]);
  if (flags.has("squash")) return fail(["error: this sandbox does not simulate --squash; use a plain merge or rebase"]);
  if (!positionals.length) return fail(["fatal: No remote for the current branch."]);
  if (positionals.length > 1) return fail(["error: this sandbox merges one branch at a time"]);
  const name = positionals[0];
  const target = resolveOr(repo, name, () => new GitError([`merge: ${name} - not something we can merge`]));
  const head = headCommit(repo);
  if (head === null) return done(moveHead(repo, target), ["Fast-forward"]);
  if (isAncestor(repo, target, head)) return done(repo, ["Already up to date."]);
  const canFastForward = isAncestor(repo, head, target);
  if (canFastForward && !flags.has("noFF")) {
    return done(moveHead(repo, target), [`Updating ${head}..${target}`, "Fast-forward"]);
  }
  if (flags.has("ffOnly")) return fail(["fatal: Not possible to fast-forward, aborting."]);
  const message = options.values.get("message")?.join("\n\n") ?? mergeMessage(repo, name);
  const made = addCommit(repo, { parents: [head, target], message });
  return done(moveHead(made.repo, made.id), ["Merge made by the 'ort' strategy."]);
}

function rebase(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, {
    flags: {
      "--abort": "idle",
      "--continue": "idle",
      "--skip": "idle",
      "--quit": "idle",
      "-i": "interactive",
      "--interactive": "interactive",
      "-q": "quiet",
    },
    values: { "--onto": "onto" },
  });
  const { flags, positionals } = options;
  if (flags.has("idle")) return fail(["fatal: No rebase in progress?"]);
  if (flags.has("interactive")) {
    return fail(["error: this sandbox does not run interactive rebase; try it in a real repository"]);
  }
  if (!positionals.length) {
    return fail([
      "fatal: There is no tracking information for the current branch.",
      "Please specify which branch you want to rebase against.",
    ]);
  }
  let start = repo;
  const output: string[] = [];
  if (positionals[1] !== undefined) {
    const switched = owns(repo.branches, positionals[1])
      ? attach(repo, positionals[1])
      : detach(
          repo,
          positionals[1],
          resolveOr(repo, positionals[1], () => new GitError([`fatal: no such branch/commit '${positionals[1]}'`])),
          false
        );
    start = switched.repo;
  }
  const upstreamName = positionals[0];
  const upstream = resolveOr(start, upstreamName, () => new GitError([`fatal: invalid upstream '${upstreamName}'`]));
  const ontoName = options.values.get("onto")?.at(-1);
  const onto =
    ontoName === undefined
      ? upstream
      : resolveOr(start, ontoName, () => new GitError([`fatal: Does not point to a valid commit '${ontoName}'`]));
  const head = requireHead(start);
  const excluded = ancestors(start, upstream);
  const replay = [...ancestors(start, head)]
    .filter((id) => !excluded.has(id) && start.commits[id].parents.length < 2)
    .sort((a, b) => start.commits[a].order - start.commits[b].order);
  const applied = new Set([...ancestors(start, onto)].map((id) => start.commits[id].patch));
  let next = start;
  let tip = onto;
  for (const id of replay) {
    const original = next.commits[id];
    if (applied.has(original.patch)) {
      output.push(`warning: skipped previously applied commit ${id}`);
      continue;
    }
    if (original.parents.length === 1 && original.parents[0] === tip) {
      tip = id;
      continue;
    }
    const made = addCommit(next, { parents: [tip], message: original.message, copyOf: id, patch: original.patch });
    next = made.repo;
    tip = made.id;
    applied.add(original.patch);
  }
  if (output.length) output.push("hint: use --reapply-cherry-picks to include skipped commits");
  if (tip === head) {
    const name = currentBranch(start);
    return done(start, [...output, name ? `Current branch ${name} is up to date.` : "HEAD is up to date."]);
  }
  next = moveHead(next, tip);
  const name = currentBranch(next);
  output.push(
    name ? `Successfully rebased and updated refs/heads/${name}.` : "Successfully rebased and updated detached HEAD."
  );
  return done(next, output);
}

function reset(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, {
    flags: {
      "--hard": "hard",
      "--soft": "soft",
      "--mixed": "mixed",
      "--keep": "hard",
      "--merge": "hard",
      "-q": "quiet",
      "--quiet": "quiet",
    },
  });
  const { flags, positionals } = options;
  if (positionals.length > 1) {
    return fail([`error: pathspec '${positionals[1]}' did not match any file(s) known to git`]);
  }
  const spec = positionals[0] ?? "HEAD";
  if (positionals[0] === undefined && headCommit(repo) === null) return done(repo);
  const target = resolveOr(repo, spec, () => unknownRevision(spec));
  const after = moveHead(repo, target);
  return done(after, flags.has("hard") ? [headIsAt(after, target)] : []);
}

function revertMessage(text: string): string {
  const reverted = /^Revert "(.*)"$/.exec(text);
  return reverted ? `Reapply "${reverted[1]}"` : `Revert "${text}"`;
}

function mainline(repo: Repo, id: string, value: string | undefined, action: string): number | null {
  const parents = repo.commits[id].parents.length;
  if (value === undefined) {
    if (parents > 1) {
      fail([`error: commit ${id} is a merge but no -m option was given.`, `fatal: ${action} failed`]);
    }
    return null;
  }
  const number = Number(value);
  if (parents < 2) fail([`error: mainline was specified but commit ${id} is not a merge.`, `fatal: ${action} failed`]);
  if (!Number.isInteger(number) || number < 1 || number > parents) {
    fail([`error: commit ${id} does not have parent ${value}`, `fatal: ${action} failed`]);
  }
  return number;
}

const SEQUENCER = {
  flags: {
    "--abort": "idle",
    "--continue": "idle",
    "--skip": "idle",
    "--quit": "idle",
    "--no-edit": "noEdit",
    "--edit": "noEdit",
    "-e": "noEdit",
    "-x": "record",
  },
  values: { "-m": "mainline", "--mainline": "mainline" },
};

function revert(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, SEQUENCER);
  if (options.flags.has("idle")) return fail(["error: no cherry-pick or revert in progress", "fatal: revert failed"]);
  if (!options.positionals.length) return fail(["usage: git revert [<options>] <commit-ish>..."]);
  let next = repo;
  const output: string[] = [];
  for (const spec of options.positionals) {
    const head = requireHead(next);
    const id = resolveOr(next, spec, () => new GitError([`fatal: bad revision '${spec}'`]));
    mainline(next, id, options.values.get("mainline")?.at(-1), "revert");
    if (!isAncestor(next, id, head)) {
      return fail([
        `error: could not revert ${id}... ${subject(next.commits[id])}`,
        `hint: ${id} is not in the history of HEAD, so there is nothing of it to undo here.`,
      ]);
    }
    const original = next.commits[id];
    const made = addCommit(next, {
      parents: [head],
      message: `${revertMessage(subject(original))}\n\nThis reverts commit ${id}.`,
    });
    next = moveHead(made.repo, made.id);
    output.push(commitLine(next, made.id));
  }
  return done(next, output);
}

function cherryPick(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, SEQUENCER);
  if (options.flags.has("idle")) {
    return fail(["error: no cherry-pick or revert in progress", "fatal: cherry-pick failed"]);
  }
  if (!options.positionals.length) return fail(["usage: git cherry-pick [<options>] <commit-ish>..."]);
  let next = repo;
  const output: string[] = [];
  for (const spec of options.positionals) {
    const head = requireHead(next);
    const id = resolveOr(next, spec, () => new GitError([`fatal: bad revision '${spec}'`]));
    const parentNumber = mainline(next, id, options.values.get("mainline")?.at(-1), "cherry-pick");
    const original = next.commits[id];
    const present = new Set([...ancestors(next, head)].map((at) => next.commits[at].patch));
    if (parentNumber === null && present.has(original.patch)) {
      return fail([
        "The previous cherry-pick is now empty, possibly due to conflict resolution.",
        `hint: ${id} is already in the history of HEAD, so there is nothing new to copy.`,
      ]);
    }
    const message = options.flags.has("record")
      ? `${original.message}\n\n(cherry picked from commit ${id})`
      : original.message;
    const made = addCommit(next, {
      parents: [head],
      message,
      copyOf: id,
      patch: parentNumber === null ? original.patch : undefined,
    });
    next = moveHead(made.repo, made.id);
    output.push(commitLine(next, made.id));
  }
  return done(next, output);
}

function fullEntry(repo: Repo, id: string): string[] {
  const commitEntry = repo.commits[id];
  const names = decorations(repo, id);
  return [
    `commit ${id}${names.length ? ` (${names.join(", ")})` : ""}`,
    ...(commitEntry.parents.length > 1 ? [`Merge: ${commitEntry.parents.join(" ")}`] : []),
    "",
    ...commitEntry.message.split("\n").map((line) => (line ? `    ${line}` : "")),
  ];
}

function log(repo: Repo, args: string[]): Outcome {
  let limit = Infinity;
  const rest: string[] = [];
  for (const arg of args) {
    if (/^-\d+$/.test(arg)) limit = Number(arg.slice(1));
    else rest.push(arg);
  }
  const options = parseOptions(rest, {
    flags: {
      "--oneline": "oneline",
      "--all": "all",
      "--first-parent": "firstParent",
      "--graph": "graph",
      "--decorate": "decorate",
      "--no-decorate": "noDecorate",
      "--reverse": "reverse",
    },
    values: { "-n": "limit", "--max-count": "limit" },
  });
  const { flags, positionals } = options;
  if (flags.has("graph")) {
    return fail(["error: this sandbox draws the graph above the terminal instead of --graph; drop the flag"]);
  }
  const typedLimit = options.values.get("limit")?.at(-1);
  if (typedLimit !== undefined) limit = Number(typedLimit);
  if (!Number.isFinite(limit) && limit !== Infinity) return fail([`fatal: '${typedLimit}': not an integer`]);
  const include: string[] = [];
  const exclude = new Set<string>();
  const walk = (id: string) => (flags.has("firstParent") ? firstParents(repo, id) : [...ancestors(repo, id)]);
  for (const spec of positionals) {
    if (spec.includes("..")) {
      const [left, right] = spec.split("..");
      const from = resolveOr(repo, left || "HEAD", () => unknownRevision(spec));
      const to = resolveOr(repo, right || "HEAD", () => unknownRevision(spec));
      for (const id of walk(from)) exclude.add(id);
      include.push(to);
    } else {
      include.push(resolveOr(repo, spec, () => unknownRevision(spec)));
    }
  }
  if (flags.has("all")) include.push(...new Set(Object.values({ ...repo.branches, ...repo.tags })));
  if (!positionals.length && !flags.has("all")) include.push(requireHead(repo));
  if (!include.length) return done(repo);
  const shown = new Set<string>();
  for (const tip of include) for (const id of walk(tip)) if (!exclude.has(id)) shown.add(id);
  let ordered = byNewest(repo, shown).slice(0, limit);
  if (flags.has("reverse")) ordered = ordered.reverse();
  const plain = flags.has("noDecorate");
  if (flags.has("oneline")) {
    return done(
      repo,
      ordered.map((id) => (plain ? `${id} ${subject(repo.commits[id])}` : oneline(repo, id)))
    );
  }
  const lines = ordered.flatMap((id, index) => [...(index ? [""] : []), ...fullEntry(repo, id)]);
  return done(repo, lines);
}

function show(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, { flags: { "--oneline": "oneline", "-s": "quiet", "--stat": "quiet" } });
  const spec = options.positionals[0] ?? "HEAD";
  if (options.positionals[0] === undefined) requireHead(repo);
  const id = resolveOr(repo, spec, () => unknownRevision(spec));
  return done(repo, options.flags.has("oneline") ? [oneline(repo, id)] : fullEntry(repo, id));
}

function status(repo: Repo): Outcome {
  if (repo.head.kind === "detached") {
    const where = repo.head.commit === repo.head.fromCommit ? "at" : "from";
    return done(repo, [`HEAD detached ${where} ${repo.head.from}`, "nothing to commit, working tree clean"]);
  }
  if (headCommit(repo) === null) {
    return done(repo, [
      `On branch ${repo.head.name}`,
      "",
      "No commits yet",
      "",
      'nothing to commit (create/copy files and use "git add" to track)',
    ]);
  }
  return done(repo, [`On branch ${repo.head.name}`, "nothing to commit, working tree clean"]);
}

function tag(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, {
    flags: {
      "-d": "delete",
      "--delete": "delete",
      "-a": "annotate",
      "--annotate": "annotate",
      "-f": "force",
      "--force": "force",
      "-l": "list",
      "--list": "list",
    },
    values: { "-m": "message", "--message": "message" },
  });
  const { flags, positionals } = options;
  if (flags.has("delete")) {
    let next = repo;
    const output: string[] = [];
    for (const name of positionals) {
      if (!owns(next.tags, name)) return fail([`error: tag '${name}' not found.`]);
      const tags = { ...next.tags };
      output.push(`Deleted tag '${name}' (was ${tags[name]})`);
      delete tags[name];
      next = { ...next, tags };
    }
    return done(next, output);
  }
  if (!positionals.length || flags.has("list")) return done(repo, Object.keys(repo.tags).sort());
  if (positionals.length > 2) return fail(["fatal: too many arguments"]);
  const [name, spec = "HEAD"] = positionals;
  if (!validRefName(name)) return fail([`fatal: '${name}' is not a valid tag name.`]);
  const existed = owns(repo.tags, name);
  if (existed && !flags.has("force")) return fail([`fatal: tag '${name}' already exists`]);
  const id = resolveOr(repo, spec, () => new GitError([`fatal: Failed to resolve '${spec}' as a valid ref.`]));
  const next = { ...repo, tags: { ...repo.tags, [name]: id } };
  return done(next, existed ? [`Updated tag '${name}' (was ${repo.tags[name]})`] : []);
}

function revParse(repo: Repo, args: string[]): Outcome {
  const options = parseOptions(args, { flags: { "--abbrev-ref": "abbrev", "--short": "short", "--verify": "verify" } });
  return done(
    repo,
    options.positionals.map((spec) => {
      if (options.flags.has("abbrev") && (spec === "HEAD" || spec === "@")) return currentBranch(repo) ?? "HEAD";
      if (options.flags.has("abbrev") && owns(repo.branches, spec)) return spec;
      return resolveOr(repo, spec, () => unknownRevision(spec));
    })
  );
}

export const HELP = [
  "Commands this sandbox understands:",
  '  git commit [-m "message"] [--amend]',
  "  git branch [-v] | git branch NAME [START] | git branch -d NAME | git branch -f NAME START | git branch -m NEW",
  "  git switch NAME | git switch -c NAME [START] | git switch --detach REF | git switch -",
  "  git checkout NAME | git checkout COMMIT | git checkout -b NAME [START]",
  "  git merge NAME [--no-ff | --ff-only]",
  "  git rebase NAME [BRANCH] | git rebase --onto NEWBASE UPSTREAM",
  "  git reset [--soft | --mixed | --hard] REF",
  "  git revert REF | git cherry-pick REF...",
  "  git log [--oneline] [--all] [--first-parent] [-n N] [A..B] | git show REF",
  "  git status | git tag [NAME [REF]] | git tag -d NAME | git rev-parse REF",
  "Refs: branch and tag names, commit ids (c1, c3'), HEAD, HEAD~2, HEAD^, main~1, HEAD^2.",
  "Type clear to empty the terminal.",
];

const COMMANDS = new Map<string, Handler>([
  ["commit", commit],
  ["branch", branch],
  ["switch", switchTo],
  ["checkout", checkout],
  ["merge", merge],
  ["rebase", rebase],
  ["reset", reset],
  ["revert", revert],
  ["cherry-pick", cherryPick],
  ["log", log],
  ["show", show],
  ["status", (repo) => status(repo)],
  ["tag", tag],
  ["rev-parse", revParse],
  ["help", (repo) => done(repo, HELP)],
  ["add", (repo) => done(repo)],
  ["init", (repo) => done(repo, [`Reinitialized existing Git repository in ${WORKTREE}/.git/`])],
]);

const NOT_SIMULATED = new Set([
  "push",
  "pull",
  "fetch",
  "clone",
  "remote",
  "stash",
  "diff",
  "restore",
  "rm",
  "mv",
  "reflog",
  "bisect",
  "blame",
  "config",
  "worktree",
  "describe",
  "shortlog",
  "grep",
  "clean",
  "notes",
  "submodule",
  "range-diff",
  "am",
  "apply",
  "format-patch",
  "gc",
  "fsck",
]);

function unknownCommand(name: string): string[] {
  const similar = [...COMMANDS.keys(), ...NOT_SIMULATED].filter((known) => editDistance(known, name) <= 2);
  const lines = [`git: '${name}' is not a git command. See 'git --help'.`];
  if (similar.length) {
    lines.push("", similar.length === 1 ? "The most similar command is" : "The most similar commands are");
    lines.push(...similar.map((known) => `\t${known}`));
  }
  return lines;
}

export function run(repo: Repo, line: string): RunResult {
  const trimmed = line.trim();
  if (!trimmed) return { repo, output: [], ok: true };
  const parsed = tokenize(trimmed);
  if (!parsed.ok) return { repo, output: [parsed.error], ok: false };
  const [program, sub, ...args] = parsed.tokens;
  if (program === "help") return { repo, output: HELP, ok: true };
  if (program !== "git") {
    const guess = COMMANDS.has(program) ? [`Did you mean 'git ${trimmed}'?`] : [];
    return {
      repo,
      output: [
        `${program}: command not found`,
        ...guess,
        "This terminal runs git commands only. Type help to list them.",
      ],
      ok: false,
    };
  }
  if (sub === undefined || sub === "--help" || sub === "-h") return { repo, output: HELP, ok: true };
  const handler = COMMANDS.get(sub);
  if (!handler) {
    const output = NOT_SIMULATED.has(sub)
      ? [`error: this sandbox does not simulate 'git ${sub}'; it models commits, branches, tags and HEAD`]
      : unknownCommand(sub);
    return { repo, output, ok: false };
  }
  try {
    const outcome = handler(repo, args);
    return { repo: outcome.repo, output: outcome.output, ok: true };
  } catch (error) {
    if (error instanceof GitError) return { repo, output: error.lines, ok: false };
    throw error;
  }
}

export function runAll(repo: Repo, lines: string[]): Repo {
  let next = repo;
  for (const line of lines) {
    const result = run(next, line);
    if (!result.ok) throw new Error(`"${line}" failed: ${result.output.join(" / ")}`);
    next = result.repo;
  }
  return next;
}

export function startRepo(setup: string[]): Repo {
  return runAll(createRepo(), setup);
}
