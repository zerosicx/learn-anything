import { describe, expect, it } from "vitest";

import {
  backtrackingStatus,
  decisionTreeLayout,
  generateSubsetSteps,
} from "@/widgets/dsa/backtracking-model";

describe("generateSubsetSteps", () => {
  it("collects all 2^n subsets of the input", () => {
    const steps = generateSubsetSteps([1, 2, 3]);
    const last = steps.at(-1);
    const collected = last?.collected ?? [];
    expect(collected).toHaveLength(8);
    expect(collected).toEqual([
      [],
      [1],
      [1, 2],
      [1, 2, 3],
      [1, 3],
      [2],
      [2, 3],
      [3],
    ]);
  });

  it("begins by collecting the empty subset", () => {
    const first = generateSubsetSteps([1, 2, 3])[0];
    expect(first?.type).toBe("collect");
    expect(first?.path).toEqual([]);
  });

  it("pairs every choose with a later un-choose of the same value", () => {
    const steps = generateSubsetSteps([1, 2, 3]);
    const chooses = steps.filter((s) => s.type === "choose").length;
    const unchooses = steps.filter((s) => s.type === "unchoose").length;
    expect(chooses).toBe(unchooses);
  });
});

describe("decisionTreeLayout", () => {
  it("has a node for every subset with the root at depth 0", () => {
    const nodes = decisionTreeLayout([1, 2, 3]);
    expect(nodes).toHaveLength(8);
    const root = nodes.find((n) => n.parentKey === null);
    expect(root?.depth).toBe(0);
    expect(root?.key).toBe("");
  });

  it("links each node to its path-minus-last parent", () => {
    const nodes = decisionTreeLayout([1, 2, 3]);
    const deepest = nodes.find((n) => n.key === "1,2,3");
    expect(deepest?.parentKey).toBe("1,2");
    expect(deepest?.depth).toBe(3);
  });
});

describe("backtrackingStatus", () => {
  it("prompts before generation", () => {
    expect(backtrackingStatus(null)).toContain("Press Generate");
  });

  it("describes a choose step", () => {
    const step = generateSubsetSteps([1, 2, 3]).find(
      (s) => s.type === "choose",
    );
    expect(backtrackingStatus(step ?? null)).toMatch(/^Choose/);
  });
});
