import { describe, expect, it } from "vitest";

import {
  MAX_VALUE,
  createInitialModel,
  popValue,
  pushValue,
  resetModel,
  type ArrayModel,
} from "@/widgets/dsa/dynamic-array-model";

function pushUntilFull(start: ArrayModel): ArrayModel {
  let model = start;
  while (model.values.length < model.capacity) {
    model = pushValue(model, 1);
  }
  return model;
}

describe("createInitialModel", () => {
  it("seeds the sample array with a power-of-two capacity", () => {
    const model = createInitialModel();
    expect(model.values).toEqual([4, 8, 15, 16, 23]);
    expect(model.capacity).toBe(8);
    expect(model.highlight).toBeNull();
    expect(model.resized).toBe(false);
  });
});

describe("pushValue", () => {
  it("appends the value and highlights the new last cell", () => {
    const model = pushValue(createInitialModel(), 42);
    expect(model.values).toEqual([4, 8, 15, 16, 23, 42]);
    expect(model.highlight).toBe(5);
    expect(model.resized).toBe(false);
  });

  it("rounds and clamps the value into the 0..99 range", () => {
    expect(pushValue(createInitialModel(), -7).values.at(-1)).toBe(0);
    expect(pushValue(createInitialModel(), 1000).values.at(-1)).toBe(MAX_VALUE);
    expect(pushValue(createInitialModel(), 3.7).values.at(-1)).toBe(4);
  });

  it("doubles capacity and flags a resize when pushing into a full array", () => {
    const full = pushUntilFull(createInitialModel());
    expect(full.values).toHaveLength(8);
    expect(full.capacity).toBe(8);
    expect(full.resized).toBe(false);

    const grown = pushValue(full, 1);
    expect(grown.values).toHaveLength(9);
    expect(grown.capacity).toBe(16);
    expect(grown.resized).toBe(true);
  });
});

describe("popValue", () => {
  it("removes the last value and clears the highlight", () => {
    const model = popValue(pushValue(createInitialModel(), 42));
    expect(model.values).toEqual([4, 8, 15, 16, 23]);
    expect(model.highlight).toBeNull();
  });

  it("is a no-op on an empty array", () => {
    const empty: ArrayModel = {
      values: [],
      capacity: 8,
      highlight: null,
      resized: false,
    };
    expect(popValue(empty).values).toEqual([]);
  });

  it("keeps capacity fixed when shrinking (dynamic arrays do not shrink)", () => {
    const grown = pushValue(pushUntilFull(createInitialModel()), 1);
    expect(popValue(grown).capacity).toBe(16);
  });
});

describe("resetModel", () => {
  it("restores the initial seed", () => {
    const changed = pushValue(pushValue(createInitialModel(), 1), 2);
    expect(resetModel()).toEqual(createInitialModel());
    expect(resetModel()).not.toEqual(changed);
  });
});
