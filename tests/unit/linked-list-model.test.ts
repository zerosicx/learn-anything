import { describe, expect, it } from "vitest";

import {
  LINKED_LIST_SEED,
  MAX_VALUE,
  appendNode,
  createLinkedListModel,
  deleteNode,
  linkedListStatus,
  prependNode,
  resetLinkedList,
} from "@/widgets/dsa/linked-list-model";

describe("createLinkedListModel", () => {
  it("seeds the sample list", () => {
    const model = createLinkedListModel();
    expect(model.nodes).toEqual([...LINKED_LIST_SEED]);
    expect(model.lastAction.type).toBe("none");
  });
});

describe("appendNode", () => {
  it("adds to the tail and clamps the value", () => {
    const model = appendNode(createLinkedListModel(), 5);
    expect(model.nodes).toEqual([4, 7, 1, 9, 5]);
    expect(model.lastAction).toEqual({ type: "appended", value: 5 });
    expect(appendNode(createLinkedListModel(), 1000).nodes.at(-1)).toBe(
      MAX_VALUE,
    );
  });
});

describe("prependNode", () => {
  it("adds to the head", () => {
    const model = prependNode(createLinkedListModel(), 2);
    expect(model.nodes).toEqual([2, 4, 7, 1, 9]);
    expect(model.lastAction).toEqual({ type: "prepended", value: 2 });
  });
});

describe("deleteNode", () => {
  it("removes the first matching value", () => {
    const model = deleteNode(createLinkedListModel(), 7);
    expect(model.nodes).toEqual([4, 1, 9]);
    expect(model.lastAction).toEqual({ type: "deleted", value: 7 });
  });

  it("flags a value that is not present and leaves the list unchanged", () => {
    const model = deleteNode(createLinkedListModel(), 42);
    expect(model.nodes).toEqual([...LINKED_LIST_SEED]);
    expect(model.lastAction).toEqual({ type: "not-found", value: 42 });
  });
});

describe("linkedListStatus", () => {
  it("shows the values and the last action", () => {
    expect(linkedListStatus(appendNode(createLinkedListModel(), 5))).toContain(
      "appended 5",
    );
    expect(linkedListStatus(deleteNode(createLinkedListModel(), 42))).toContain(
      "42 not found",
    );
  });

  it("reports an empty list", () => {
    let model = createLinkedListModel();
    for (const v of [...LINKED_LIST_SEED]) model = deleteNode(model, v);
    expect(linkedListStatus(model)).toContain("empty");
  });
});

describe("resetLinkedList", () => {
  it("restores the seed", () => {
    expect(resetLinkedList()).toEqual(createLinkedListModel());
  });
});
