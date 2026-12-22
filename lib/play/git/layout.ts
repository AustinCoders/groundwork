import { DEFAULT_BRANCH, currentBranch, headCommit, reachable } from "./repo";
import type { Graph, GraphEdge, GraphNode, GraphPoint, Repo } from "./types";

type Interval = [start: number, end: number];

function startingTips(repo: Repo, columnOf: (id: string) => number): string[] {
  const byTip = (record: Record<string, string>) => (a: string, b: string) =>
    Number(b === DEFAULT_BRANCH) - Number(a === DEFAULT_BRANCH) ||
    columnOf(record[a]) - columnOf(record[b]) ||
    a.localeCompare(b);
  const branches = Object.keys(repo.branches).sort(byTip(repo.branches));
  const tags = Object.keys(repo.tags).sort(byTip(repo.tags));
  const head = repo.head.kind === "detached" ? [repo.head.commit] : [];
  return [...branches.map((name) => repo.branches[name]), ...tags.map((name) => repo.tags[name]), ...head];
}

function freeLane(occupied: Interval[][], [start, end]: Interval): number {
  for (let lane = 1; ; lane++) {
    const taken = occupied[lane] ?? [];
    if (taken.every(([from, to]) => end < from || start > to)) return lane;
  }
}

export function layout(repo: Repo): Graph {
  const commits = Object.values(repo.commits).sort((a, b) => a.order - b.order);
  const column = new Map(commits.map((commit, index) => [commit.id, index]));
  const columnOf = (id: string) => column.get(id)!;
  const lane = new Map<string, number>();
  const occupied: Interval[][] = [];
  const mergedInto = new Map<string, number>();
  for (const commit of commits) {
    for (const parent of commit.parents.slice(1)) {
      mergedInto.set(parent, Math.max(mergedInto.get(parent) ?? -1, columnOf(commit.id)));
    }
  }

  const tips = [...startingTips(repo, columnOf), ...[...commits].reverse().map((commit) => commit.id)];
  for (const tip of tips) {
    if (lane.has(tip)) continue;
    const chain: string[] = [];
    let at: string | undefined = tip;
    while (at !== undefined && !lane.has(at)) {
      chain.push(at);
      at = repo.commits[at].parents[0];
    }
    const start = at !== undefined ? columnOf(at) : columnOf(chain[chain.length - 1]);
    const merged = mergedInto.get(chain[0]);
    const end = Math.max(columnOf(chain[0]), merged === undefined ? -1 : merged - 1);
    const chosen = occupied.length === 0 ? 0 : freeLane(occupied, [start, end]);
    occupied[chosen] = [...(occupied[chosen] ?? []), [start, end]];
    for (const id of chain) lane.set(id, chosen);
  }

  const nodesIn = new Map<number, Set<number>>();
  for (const commit of commits) {
    const row = lane.get(commit.id)!;
    nodesIn.set(row, (nodesIn.get(row) ?? new Set()).add(columnOf(commit.id)));
  }
  const clear = (row: number, from: number, to: number) => {
    const taken = nodesIn.get(row) ?? new Set<number>();
    for (let col = from + 1; col < to; col++) if (taken.has(col)) return false;
    return true;
  };
  const point = (id: string): GraphPoint => ({ column: columnOf(id), lane: lane.get(id)! });

  const edges: GraphEdge[] = [];
  for (const commit of commits) {
    commit.parents.forEach((parent, index) => {
      const from = point(parent);
      const to = point(commit.id);
      const merge = index > 0;
      let points: GraphPoint[] = [from, to];
      if (from.lane !== to.lane && to.column - from.column > 1) {
        if (merge && clear(from.lane, from.column, to.column)) {
          points = [from, { column: to.column - 1, lane: from.lane }, to];
        } else if (clear(to.lane, from.column, to.column)) {
          points = [from, { column: from.column + 1, lane: to.lane }, to];
        }
      }
      edges.push({ from: parent, to: commit.id, merge, lane: merge ? from.lane : to.lane, points });
    });
  }

  const kept = reachable(repo);
  const head = headCommit(repo);
  const current = currentBranch(repo);
  const branchNames = Object.keys(repo.branches).sort(
    (a, b) => Number(b === current) - Number(a === current) || a.localeCompare(b)
  );
  const tagNames = Object.keys(repo.tags).sort();
  const nodes: GraphNode[] = commits.map((commit) => ({
    id: commit.id,
    message: commit.message.split("\n")[0],
    column: columnOf(commit.id),
    lane: lane.get(commit.id)!,
    reachable: kept.has(commit.id),
    head: commit.id === head,
    branches: branchNames.filter((name) => repo.branches[name] === commit.id),
    tags: tagNames.filter((name) => repo.tags[name] === commit.id),
  }));

  return {
    nodes,
    edges,
    columns: commits.length,
    lanes: occupied.length,
    current,
    detached: repo.head.kind === "detached",
  };
}
