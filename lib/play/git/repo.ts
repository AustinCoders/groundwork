import type { Commit, Repo } from "./types";

export const DEFAULT_BRANCH = "main";

export function createRepo(): Repo {
  return {
    commits: {},
    branches: {},
    tags: {},
    head: { kind: "branch", name: DEFAULT_BRANCH },
    previous: null,
    next: 1,
  };
}

export function owns(record: object, key: string): boolean {
  return Object.hasOwn(record, key);
}

export function commitOf(repo: Repo, id: string): Commit {
  return repo.commits[id];
}

export function subject(commit: Commit): string {
  return commit.message.split("\n")[0];
}

export function headCommit(repo: Repo): string | null {
  if (repo.head.kind === "detached") return repo.head.commit;
  return owns(repo.branches, repo.head.name) ? repo.branches[repo.head.name] : null;
}

export function currentBranch(repo: Repo): string | null {
  return repo.head.kind === "branch" ? repo.head.name : null;
}

export function ancestors(repo: Repo, id: string): Set<string> {
  const seen = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const at = queue.pop()!;
    if (seen.has(at) || !owns(repo.commits, at)) continue;
    seen.add(at);
    queue.push(...repo.commits[at].parents);
  }
  return seen;
}

export function isAncestor(repo: Repo, ancestor: string, descendant: string): boolean {
  return ancestors(repo, descendant).has(ancestor);
}

export function mergeBase(repo: Repo, a: string, b: string): string | null {
  const fromB = ancestors(repo, b);
  let best: Commit | null = null;
  for (const id of ancestors(repo, a)) {
    if (!fromB.has(id)) continue;
    const commit = repo.commits[id];
    if (!best || commit.order > best.order) best = commit;
  }
  return best ? best.id : null;
}

export function firstParents(repo: Repo, id: string): string[] {
  const line: string[] = [];
  for (let at: string | undefined = id; at !== undefined; at = repo.commits[at].parents[0]) line.push(at);
  return line;
}

export function byNewest(repo: Repo, ids: Iterable<string>): string[] {
  return [...ids].sort((a, b) => repo.commits[b].order - repo.commits[a].order);
}

export function refTips(repo: Repo): string[] {
  const head = headCommit(repo);
  return [...Object.values(repo.branches), ...Object.values(repo.tags), ...(head ? [head] : [])];
}

export function reachable(repo: Repo): Set<string> {
  const seen = new Set<string>();
  for (const tip of refTips(repo)) for (const id of ancestors(repo, tip)) seen.add(id);
  return seen;
}

export function isCommitId(name: string): boolean {
  return /^c\d+'*$/.test(name);
}

export function validRefName(name: string): boolean {
  return (
    /^[A-Za-z0-9_][A-Za-z0-9._/-]*$/.test(name) &&
    !name.includes("..") &&
    !name.includes("//") &&
    !name.includes("/.") &&
    !/[./]$/.test(name) &&
    !name.endsWith(".lock") &&
    name !== "HEAD" &&
    !isCommitId(name)
  );
}

export type RefKind = "head" | "branch" | "tag" | "commit";

export function refKind(repo: Repo, name: string): RefKind | null {
  if (name === "HEAD" || name === "@") return "head";
  if (owns(repo.branches, name)) return "branch";
  if (owns(repo.tags, name)) return "tag";
  if (owns(repo.commits, name)) return "commit";
  return null;
}

function baseCommit(repo: Repo, name: string): string | null {
  switch (refKind(repo, name)) {
    case "head":
      return headCommit(repo);
    case "branch":
      return repo.branches[name];
    case "tag":
      return repo.tags[name];
    case "commit":
      return name;
    default:
      return null;
  }
}

export function resolveRef(repo: Repo, spec: string): string | null {
  const match = /^([^~^]+)((?:[~^]\d*)*)$/.exec(spec);
  if (!match) return null;
  let current = baseCommit(repo, match[1]);
  if (current === null) return null;
  for (const step of match[2].matchAll(/([~^])(\d*)/g)) {
    const count = step[2] === "" ? 1 : Number(step[2]);
    if (step[1] === "~") {
      for (let taken = 0; taken < count; taken++) {
        const parent: string | undefined = repo.commits[current].parents[0];
        if (parent === undefined) return null;
        current = parent;
      }
    } else if (count > 0) {
      const parent: string | undefined = repo.commits[current].parents[count - 1];
      if (parent === undefined) return null;
      current = parent;
    }
  }
  return current;
}

export function copyId(repo: Repo, id: string): string {
  let candidate = `${id}'`;
  while (owns(repo.commits, candidate)) candidate += "'";
  return candidate;
}

export function addCommit(
  repo: Repo,
  { parents, message, copyOf, patch }: { parents: string[]; message: string; copyOf?: string; patch?: string }
): { repo: Repo; id: string } {
  const id = copyOf ? copyId(repo, copyOf) : `c${repo.next}`;
  const commit: Commit = {
    id,
    parents,
    message,
    order: Object.keys(repo.commits).length,
    patch: patch ?? id,
  };
  return {
    repo: { ...repo, commits: { ...repo.commits, [id]: commit }, next: copyOf ? repo.next : repo.next + 1 },
    id,
  };
}

export function moveHead(repo: Repo, id: string): Repo {
  if (repo.head.kind === "detached") return { ...repo, head: { ...repo.head, commit: id } };
  return { ...repo, branches: { ...repo.branches, [repo.head.name]: id } };
}

export function decorations(repo: Repo, id: string): string[] {
  const names: string[] = [];
  const current = currentBranch(repo);
  if (headCommit(repo) === id) names.push(current ? `HEAD -> ${current}` : "HEAD");
  for (const name of Object.keys(repo.branches).sort()) {
    if (repo.branches[name] === id && name !== current) names.push(name);
  }
  for (const name of Object.keys(repo.tags).sort()) {
    if (repo.tags[name] === id) names.push(`tag: ${name}`);
  }
  return names;
}

export function oneline(repo: Repo, id: string): string {
  const names = decorations(repo, id);
  return `${id}${names.length ? ` (${names.join(", ")})` : ""} ${subject(repo.commits[id])}`;
}

export function describeRepo(repo: Repo): string {
  const count = Object.keys(repo.commits).length;
  if (!count) return `No commits yet. HEAD is on ${currentBranch(repo) ?? "a branch"}, which has no commits.`;
  const branches = Object.keys(repo.branches)
    .sort()
    .map((name) => `${name} at ${repo.branches[name]}`);
  const tags = Object.keys(repo.tags)
    .sort()
    .map((name) => `tag ${name} at ${repo.tags[name]}`);
  const head =
    repo.head.kind === "branch"
      ? `HEAD is on ${repo.head.name}${headCommit(repo) ? ` at ${headCommit(repo)}` : ", which has no commits"}`
      : `HEAD is detached at ${repo.head.commit}`;
  const orphans = Object.keys(repo.commits).length - reachable(repo).size;
  const parts = [
    `${count} ${count === 1 ? "commit" : "commits"}`,
    ...branches,
    ...tags,
    head,
    ...(orphans ? [`${orphans} ${orphans === 1 ? "commit is" : "commits are"} no longer on any branch`] : []),
  ];
  return `${parts.join(". ")}.`;
}
