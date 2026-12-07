import { describe, expect, it } from "vitest";

import {
  BINARY_SEARCH_DATA,
  binarySearchStatus,
  createBinarySearchModel,
  resetBinarySearch,
  stepBinarySearch,
} from "@/widgets/dsa/binary-search-model";

describe("createBinarySearchModel", () => {
  it("spans the whole array with no midpoint yet", () => {
    const model = createBinarySearchModel();
    expect(model.low).toBe(0);
    expect(model.high).toBe(BINARY_SEARCH_DATA.length - 1);
    expect(model.mid).toBeNull();
    expect(model.eliminated.size).toBe(0);
  });
});

describe("stepBinarySearch", () => {
  it("picks the midpoint on the first step", () => {
    const model = stepBinarySearch(createBinarySearchModel(42));
    expect(model.mid).toBe(5);
    expect(model.found).toBe(false);
  });

  it("finds the target and records the index", () => {
    let model = createBinarySearchModel(42);
    while (!model.found && !model.done) model = stepBinarySearch(model);
    expect(model.found).toBe(true);
    expect(model.mid).toBe(7);
  });

  it("eliminates the discarded half each step", () => {
    const first = stepBinarySearch(createBinarySearchModel(91));
    const second = stepBinarySearch(first);
    expect(second.eliminated.size).toBeGreaterThan(0);
    expect(second.low).toBeGreaterThan(first.low);
  });

  it("reports done when the target is absent", () => {
    let model = createBinarySearchModel(99);
    while (!model.found && !model.done) model = stepBinarySearch(model);
    expect(model.found).toBe(false);
    expect(model.done).toBe(true);
    expect(model.mid).toBeNull();
  });

  it("is a no-op once found or done", () => {
    let model = createBinarySearchModel(42);
    while (!model.found && !model.done) model = stepBinarySearch(model);
    expect(stepBinarySearch(model)).toEqual(model);
  });
});

describe("binarySearchStatus", () => {
  it("prompts to begin before the first step", () => {
    expect(binarySearchStatus(createBinarySearchModel())).toContain(
      "press Step",
    );
  });

  it("announces the found index", () => {
    let model = createBinarySearchModel(42);
    while (!model.found && !model.done) model = stepBinarySearch(model);
    expect(binarySearchStatus(model)).toContain("index 7");
  });
});

describe("resetBinarySearch", () => {
  it("restores the initial state for the target", () => {
    expect(resetBinarySearch(16)).toEqual(createBinarySearchModel(16));
  });
});
