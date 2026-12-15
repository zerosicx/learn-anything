// The 16 DSA chapters from content/series/dsa/_series.json, with the
// prerequisite links of the NeetCode roadmap the series follows.

export const chapters = [
  { id: "arrays", title: "Arrays & Hashing", section: "Foundations" },
  { id: "two-pointers", title: "Two Pointers", section: "Foundations" },
  { id: "stacks", title: "Stacks", section: "Foundations" },
  { id: "binary-search", title: "Binary Search", section: "Search" },
  { id: "sliding-window", title: "Sliding Window", section: "Search" },
  { id: "linked-lists", title: "Linked Lists", section: "Linked" },
  { id: "trees", title: "Trees", section: "Trees" },
  { id: "tries", title: "Tries", section: "Trees" },
  { id: "heap", title: "Heap / Priority Queue", section: "Trees" },
  { id: "backtracking", title: "Backtracking", section: "Recursion" },
  { id: "graphs", title: "Graphs", section: "Graphs" },
  { id: "dp", title: "Dynamic Programming", section: "Optimisation" },
  { id: "greedy", title: "Greedy", section: "Optimisation" },
  { id: "intervals", title: "Intervals", section: "Optimisation" },
  { id: "math", title: "Math & Geometry", section: "Maths" },
  { id: "bits", title: "Bit Manipulation", section: "Maths" },
];

export const prerequisites = [
  ["arrays", "two-pointers"],
  ["arrays", "stacks"],
  ["two-pointers", "binary-search"],
  ["two-pointers", "sliding-window"],
  ["two-pointers", "linked-lists"],
  ["binary-search", "trees"],
  ["linked-lists", "trees"],
  ["trees", "tries"],
  ["trees", "heap"],
  ["trees", "backtracking"],
  ["backtracking", "graphs"],
  ["backtracking", "dp"],
  ["heap", "intervals"],
  ["heap", "greedy"],
  ["graphs", "math"],
  ["dp", "bits"],
  ["dp", "math"],
];

// Breadth-first levels from a start chapter, following links both ways so
// every chapter is reachable from every other.
export function bfsLevels(startId) {
  const neighbours = new Map(chapters.map((c) => [c.id, []]));
  for (const [a, b] of prerequisites) {
    neighbours.get(a).push(b);
    neighbours.get(b).push(a);
  }
  const level = new Map([[startId, 0]]);
  const queue = [startId];
  while (queue.length) {
    const id = queue.shift();
    for (const next of neighbours.get(id)) {
      if (level.has(next)) continue;
      level.set(next, level.get(id) + 1);
      queue.push(next);
    }
  }
  return level;
}
