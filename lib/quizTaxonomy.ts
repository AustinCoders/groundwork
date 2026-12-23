export const PATTERNS = [
  { id: "complexity-analysis", label: "Complexity analysis" },
  { id: "js-collections", label: "JavaScript collections" },
  { id: "in-place-array", label: "In-place array tricks" },
  { id: "prefix-sum", label: "Prefix sums" },
  { id: "hash-map", label: "Hash map lookup" },
  { id: "two-pointers", label: "Two pointers" },
  { id: "sliding-window", label: "Sliding window" },
  { id: "binary-search", label: "Binary search" },
  { id: "recursion", label: "Recursion" },
  { id: "divide-and-conquer", label: "Divide and conquer" },
  { id: "sorting", label: "Sorting" },
  { id: "stack", label: "Stack" },
  { id: "queue", label: "Queue" },
  { id: "linked-list", label: "Linked list pointers" },
  { id: "fast-slow-pointers", label: "Fast and slow pointers" },
  { id: "tree-traversal", label: "Tree traversal" },
  { id: "tree-recursion", label: "Tree recursion" },
  { id: "bst", label: "Binary search tree" },
  { id: "heap", label: "Heap and top-k" },
  { id: "graph-traversal", label: "Graph traversal" },
  { id: "grid-bfs", label: "BFS on a grid" },
  { id: "topological-sort", label: "Topological sort" },
  { id: "shortest-path", label: "Shortest path" },
  { id: "minimum-spanning-tree", label: "Minimum spanning tree" },
  { id: "union-find", label: "Union-find" },
  { id: "strongly-connected", label: "Strongly connected components" },
  { id: "backtracking", label: "Backtracking" },
  { id: "dp-1d", label: "DP in one dimension" },
  { id: "dp-2d", label: "DP in two dimensions" },
  { id: "dp-state-machine", label: "DP state machine" },
  { id: "knapsack", label: "Knapsack" },
  { id: "bitmask-dp", label: "Bitmask DP" },
  { id: "greedy", label: "Greedy" },
  { id: "intervals", label: "Intervals and sweep line" },
  { id: "bit-manipulation", label: "Bit manipulation" },
  { id: "matrix", label: "Matrix traversal" },
  { id: "trie", label: "Trie" },
  { id: "monotonic-stack", label: "Monotonic stack" },
  { id: "math", label: "Number theory" },
  { id: "segment-tree", label: "Segment tree" },
  { id: "fenwick-tree", label: "Fenwick tree" },
  { id: "sparse-table", label: "Sparse table" },
  { id: "string-matching", label: "String matching" },
  { id: "design", label: "Data structure design" },
  { id: "interview-strategy", label: "Interview strategy" },
  { id: "randomization", label: "Randomization and sampling" },
  { id: "game-dp", label: "Game and probability DP" },
  { id: "ordered-set", label: "Ordered set" },
] as const;

export const SKILLS = [
  { id: "recognise", label: "Recognise" },
  { id: "complexity", label: "Complexity" },
  { id: "trace", label: "Trace" },
  { id: "edge-case", label: "Edge case" },
] as const;

export const STYLES = [
  { id: "online-assessment", label: "Online assessment" },
  { id: "phone-screen", label: "Phone screen" },
  { id: "onsite", label: "Onsite round" },
] as const;

export type PatternId = (typeof PATTERNS)[number]["id"];
export type SkillId = (typeof SKILLS)[number]["id"];
export type StyleId = (typeof STYLES)[number]["id"];

export const DESIGN_SKILLS = [
  { id: "concept", label: "Concept" },
  { id: "tradeoff", label: "Trade-off" },
  { id: "diagnose", label: "Diagnose a failure" },
  { id: "estimate", label: "Estimate" },
  { id: "sequence", label: "Sequence" },
] as const;

export type DesignSkillId = (typeof DESIGN_SKILLS)[number]["id"];
