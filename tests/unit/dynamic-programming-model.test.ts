import { describe, expect, it } from "vitest";

import {
  buildFib,
  layoutFib,
  type FibStep,
} from "@/widgets/dsa/dynamic-programming-model";

function lastStep(steps: FibStep[]): FibStep {
  const step = steps.at(-1);
  if (!step) throw new Error("expected at least one step");
  return step;
}

describe("buildFib", () => {
  it("computes the correct final result", () => {
    expect(lastStep(buildFib(4).steps).result).toBe(3);
    expect(lastStep(buildFib(5).steps).result).toBe(5);
    expect(lastStep(buildFib(7).steps).result).toBe(13);
  });

  it("creates one node per recursive call (2n-1 for fib(n))", () => {
    expect(buildFib(5).nodes.length).toBe(9);
    expect(buildFib(4).nodes.length).toBe(7);
  });

  it("opens with a call to fib(n) and closes with its computed value", () => {
    const { steps } = buildFib(5);
    expect(steps[0]?.type).toBe("call");
    expect(steps[0]?.val).toBe(5);
    expect(lastStep(steps).type).toBe("computed");
    expect(lastStep(steps).val).toBe(5);
  });

  it("reuses cached values instead of recomputing larger subproblems", () => {
    const cached = buildFib(5).steps.filter((s) => s.type === "cached");
    expect(cached.map((s) => s.val).sort()).toEqual([2, 3]);
  });

  it("resolves fib(0) and fib(1) directly as base cases each time", () => {
    const base = buildFib(5).steps.filter((s) => s.type === "base");
    expect(base.map((s) => s.val).sort()).toEqual([0, 1, 1]);
  });

  it("fills the memo table with every value up to n", () => {
    const memo = lastStep(buildFib(5).steps).memo;
    expect(
      Object.keys(memo)
        .map(Number)
        .sort((a, b) => a - b),
    ).toEqual([0, 1, 2, 3, 4, 5]);
  });
});

describe("layoutFib", () => {
  it("positions every node with the root at depth 0", () => {
    const { nodes } = buildFib(5);
    const positions = layoutFib(nodes);
    expect(positions.size).toBe(nodes.length);
    expect(positions.get(0)?.y).toBe(0);
  });

  it("places child nodes deeper than their parent", () => {
    const { nodes } = buildFib(4);
    const positions = layoutFib(nodes);
    for (const node of nodes) {
      if (node.parentId < 0) continue;
      const self = positions.get(node.id);
      const parent = positions.get(node.parentId);
      expect(self && parent && self.y > parent.y).toBe(true);
    }
  });
});
