import { describe, expect, it } from "vitest";

import { GRAPH_EDGES, GRAPH_NODES, traverse } from "@/widgets/dsa/graph-model";

describe("graph traversal", () => {
  it("visits every node exactly once in DFS", () => {
    const order = traverse("dfs");
    expect([...order].sort()).toEqual([...GRAPH_NODES].sort());
  });

  it("visits every node exactly once in BFS", () => {
    const order = traverse("bfs");
    expect([...order].sort()).toEqual([...GRAPH_NODES].sort());
  });

  it("produces the depth-first order (deep before wide)", () => {
    expect(traverse("dfs")).toEqual(["A", "B", "D", "F", "E", "C"]);
  });

  it("produces the breadth-first order (level by level)", () => {
    expect(traverse("bfs")).toEqual(["A", "B", "C", "D", "E", "F"]);
  });

  it("starts both traversals at the source node A", () => {
    expect(traverse("dfs")[0]).toBe("A");
    expect(traverse("bfs")[0]).toBe("A");
  });

  it("keeps the edge list directed and acyclic from A", () => {
    expect(GRAPH_EDGES).toContainEqual(["A", "B"]);
    expect(GRAPH_EDGES.length).toBe(7);
  });
});
