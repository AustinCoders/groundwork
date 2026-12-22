export type Commit = {
  id: string;
  parents: string[];
  message: string;
  order: number;
  patch: string;
};

export type Head =
  { kind: "branch"; name: string } | { kind: "detached"; commit: string; from: string; fromCommit: string };

export type Repo = {
  commits: Record<string, Commit>;
  branches: Record<string, string>;
  tags: Record<string, string>;
  head: Head;
  previous: string | null;
  next: number;
};

export type RunResult = { repo: Repo; output: string[]; ok: boolean };

export type CheckRule =
  | { kind: "head-on"; branch: string }
  | { kind: "detached" }
  | { kind: "same-commit"; a: string; b: string }
  | { kind: "merge-commit"; ref: string }
  | { kind: "linear"; ref: string }
  | { kind: "contains"; ref: string; message: string }
  | { kind: "lacks"; ref: string; message: string }
  | { kind: "branch-exists"; name: string }
  | { kind: "count"; ref: string; min: number }
  | { kind: "diverged"; a: string; b: string }
  | { kind: "parent"; ref: string; parent: string }
  | { kind: "descends"; ref: string; from: string };

export type Check = CheckRule & { label?: string };

export type CheckResult = { label: string; passed: boolean };

export type Scenario = {
  id: string;
  title: string;
  setup: string[];
  task: string;
  checks: Check[];
  hint: string;
  solution: string[];
};

export type GraphPoint = { column: number; lane: number };

export type GraphNode = {
  id: string;
  message: string;
  column: number;
  lane: number;
  reachable: boolean;
  head: boolean;
  branches: string[];
  tags: string[];
};

export type GraphEdge = { from: string; to: string; merge: boolean; lane: number; points: GraphPoint[] };

export type Graph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  columns: number;
  lanes: number;
  current: string | null;
  detached: boolean;
};
