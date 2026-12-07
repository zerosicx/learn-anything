import { describe, expect, it } from "vitest";

import {
  MAX_VALUE,
  STACK_SEED,
  createStackModel,
  popStack,
  pushStack,
  resetStack,
  stackStatus,
  topIndex,
} from "@/widgets/dsa/stack-model";

describe("createStackModel", () => {
  it("seeds the sample stack bottom-to-top", () => {
    const model = createStackModel();
    expect(model.values).toEqual([...STACK_SEED]);
    expect(topIndex(model)).toBe(2);
  });
});

describe("pushStack", () => {
  it("adds the value on top and flags the push", () => {
    const model = pushStack(createStackModel(), 5);
    expect(model.values).toEqual([42, 17, 8, 5]);
    expect(model.justPushed).toBe(true);
    expect(topIndex(model)).toBe(3);
  });

  it("rounds and clamps the pushed value into range", () => {
    expect(pushStack(createStackModel(), 1000).values.at(-1)).toBe(MAX_VALUE);
    expect(pushStack(createStackModel(), -4).values.at(-1)).toBe(0);
    expect(pushStack(createStackModel(), 3.6).values.at(-1)).toBe(4);
  });
});

describe("popStack", () => {
  it("removes the top value", () => {
    const model = popStack(createStackModel());
    expect(model.values).toEqual([42, 17]);
    expect(model.justPushed).toBe(false);
  });

  it("is a no-op on an empty stack", () => {
    let model = createStackModel();
    model = popStack(popStack(popStack(model)));
    expect(model.values).toEqual([]);
    expect(popStack(model).values).toEqual([]);
    expect(topIndex(model)).toBeNull();
  });
});

describe("stackStatus", () => {
  it("reports size, top and peek", () => {
    expect(stackStatus(createStackModel())).toContain("Size: 3");
    expect(stackStatus(createStackModel())).toContain("top 8");
  });

  it("reports an empty stack", () => {
    const empty = popStack(popStack(popStack(createStackModel())));
    expect(stackStatus(empty)).toContain("empty");
  });
});

describe("resetStack", () => {
  it("restores the seed", () => {
    expect(resetStack()).toEqual(createStackModel());
  });
});
