/*
  Pure traversal logic for the Graphs "DFS vs BFS" visualiser. The node
  coordinates live in the component (they are a rendering concern); this module
  owns the graph shape and the visitation order each traversal produces, so the
  ordering is unit-testable without a DOM.
*/

export const GRAPH_NODES: readonly string[] = ["A", "B", "C", "D", "E", "F"];

export const GRAPH_EDGES: ReadonlyArray<readonly [string, string]> = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["B", "E"],
  ["C", "D"],
  ["D", "F"],
  ["E", "F"],
];

export type TraversalKind = "dfs" | "bfs";

export const TRAVERSAL_LABELS: Record<TraversalKind, string> = {
  dfs: "Run DFS",
  bfs: "Run BFS",
};

function adjacency(): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  for (const node of GRAPH_NODES) adj.set(node, []);
  for (const [from, to] of GRAPH_EDGES) adj.get(from)?.push(to);
  return adj;
}

function depthFirstOrder(adj: Map<string, string[]>, start: string): string[] {
  const order: string[] = [];
  const visited = new Set<string>();
  const stack: string[] = [start];
  while (stack.length > 0) {
    const node = stack.pop();
    if (node === undefined || visited.has(node)) continue;
    visited.add(node);
    order.push(node);
    const neighbours = [...(adj.get(node) ?? [])].reverse();
    for (const next of neighbours) {
      if (!visited.has(next)) stack.push(next);
    }
  }
  return order;
}

function breadthFirstOrder(
  adj: Map<string, string[]>,
  start: string,
): string[] {
  const order: string[] = [];
  const visited = new Set<string>([start]);
  const queue: string[] = [start];
  while (queue.length > 0) {
    const node = queue.shift();
    if (node === undefined) continue;
    order.push(node);
    for (const next of adj.get(node) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return order;
}

/** Visitation order for a traversal starting at node "A". */
export function traverse(kind: TraversalKind): string[] {
  const adj = adjacency();
  return kind === "dfs"
    ? depthFirstOrder(adj, "A")
    : breadthFirstOrder(adj, "A");
}
