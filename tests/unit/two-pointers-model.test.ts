import { describe, expect, it } from "vitest";

import {
  DEFAULT_TARGET,
  TWO_POINTERS_DATA,
  createTwoPointersModel,
  resetTwoPointers,
  stepTwoPointers,
  twoPointersStatus,
} from "@/widgets/dsa/two-pointers-model";

describe("createTwoPointersModel", () => {
  it("seeds pointers at both ends of the sorted array", () => {
    const model = createTwoPointersModel();
    expect(model.values).toEqual([...TWO_POINTERS_DATA]);
    expect(model.left).toBe(0);
    expect(model.right).toBe(7);
    expect(model.target).toBe(DEFAULT_TARGET);
    expect(model.found).toBe(false);
    expect(model.done).toBe(false);
  });
});

describe("stepTwoPointers", () => {
  it("moves the right pointer left when the sum is above target", () => {
    const model = createTwoPointersModel(14);
    const next = stepTwoPointers(model);
    expect(next.left).toBe(0);
    expect(next.right).toBe(6);
  });

  it("moves the left pointer right when the sum is below target", () => {
    const model = createTwoPointersModel(30);
    const next = stepTwoPointers(model);
    expect(next.left).toBe(1);
    expect(next.right).toBe(7);
  });

  it("finds a pair that sums to the target", () => {
    let model = createTwoPointersModel(16);
    while (!model.found && !model.done) model = stepTwoPointers(model);
    expect(model.found).toBe(true);
    const sum =
      (model.values[model.left] ?? 0) + (model.values[model.right] ?? 0);
    expect(sum).toBe(16);
  });

  it("reports done when no pair exists", () => {
    let model = createTwoPointersModel(100);
    while (!model.found && !model.done) model = stepTwoPointers(model);
    expect(model.found).toBe(false);
    expect(model.done).toBe(true);
  });

  it("is a no-op once found or done", () => {
    const found = stepTwoPointers(createTwoPointersModel(19));
    expect(found.found).toBe(true);
    expect(stepTwoPointers(found)).toEqual(found);
  });
});

describe("twoPointersStatus", () => {
  it("describes the comparison and the move direction", () => {
    expect(twoPointersStatus(createTwoPointersModel(14))).toContain(
      "move R left",
    );
    expect(twoPointersStatus(createTwoPointersModel(30))).toContain(
      "move L right",
    );
  });

  it("announces a found pair", () => {
    const found = stepTwoPointers(createTwoPointersModel(19));
    expect(twoPointersStatus(found)).toMatch(/^Found/);
  });
});

describe("resetTwoPointers", () => {
  it("restores the initial state for the given target", () => {
    expect(resetTwoPointers(9)).toEqual(createTwoPointersModel(9));
  });
});
