import { describe, expect, it } from "vitest";

import { TRAVERSAL_LABELS, traversalOrder } from "@/widgets/dsa/tree-model";

describe("traversalOrder", () => {
  it("visits inorder as a sorted sequence (BST property)", () => {
    expect(traversalOrder("inorder")).toEqual([1, 3, 5, 7, 10, 12, 15, 20]);
  });

  it("visits preorder root-first", () => {
    expect(traversalOrder("preorder")).toEqual([10, 5, 3, 1, 7, 15, 12, 20]);
  });

  it("visits postorder children-first", () => {
    expect(traversalOrder("postorder")).toEqual([1, 3, 7, 5, 12, 20, 15, 10]);
  });

  it("visits level-order breadth-first", () => {
    expect(traversalOrder("levelorder")).toEqual([10, 5, 15, 3, 7, 12, 20, 1]);
  });

  it("covers every node exactly once for each traversal", () => {
    for (const type of [
      "inorder",
      "preorder",
      "postorder",
      "levelorder",
    ] as const) {
      expect([...traversalOrder(type)].sort((a, b) => a - b)).toEqual([
        1, 3, 5, 7, 10, 12, 15, 20,
      ]);
    }
  });
});

describe("TRAVERSAL_LABELS", () => {
  it("has a human label for each traversal", () => {
    expect(TRAVERSAL_LABELS.levelorder).toBe("Level-order");
  });
});
