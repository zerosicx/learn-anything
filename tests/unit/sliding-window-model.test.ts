import { describe, expect, it } from "vitest";

import {
  SLIDING_WINDOW_DATA,
  contractWindow,
  createSlidingWindowModel,
  expandWindow,
  resetSlidingWindow,
  slideWindow,
  slidingWindowStatus,
  windowElements,
  windowSize,
  windowSum,
} from "@/widgets/dsa/sliding-window-model";

describe("createSlidingWindowModel", () => {
  it("seeds a window of size three at the start", () => {
    const model = createSlidingWindowModel();
    expect(model.values).toEqual([...SLIDING_WINDOW_DATA]);
    expect(model.left).toBe(0);
    expect(model.right).toBe(2);
    expect(windowSize(model)).toBe(3);
    expect(windowElements(model)).toEqual([2, 7, 1]);
    expect(windowSum(model)).toBe(10);
  });
});

describe("slideWindow", () => {
  it("moves both edges right keeping the size", () => {
    const model = slideWindow(createSlidingWindowModel());
    expect(model.left).toBe(1);
    expect(model.right).toBe(3);
    expect(windowSize(model)).toBe(3);
  });

  it("stops at the end of the array", () => {
    let model = createSlidingWindowModel();
    for (let i = 0; i < 20; i++) model = slideWindow(model);
    expect(model.right).toBe(SLIDING_WINDOW_DATA.length - 1);
    expect(windowSize(model)).toBe(3);
  });
});

describe("expandWindow", () => {
  it("grows the window to the right", () => {
    const model = expandWindow(createSlidingWindowModel());
    expect(model.left).toBe(0);
    expect(model.right).toBe(3);
    expect(windowSize(model)).toBe(4);
  });
});

describe("contractWindow", () => {
  it("shrinks the window from the left", () => {
    const model = contractWindow(createSlidingWindowModel());
    expect(model.left).toBe(1);
    expect(model.right).toBe(2);
    expect(windowSize(model)).toBe(2);
  });

  it("never shrinks past a single element", () => {
    let model = createSlidingWindowModel();
    model = contractWindow(contractWindow(contractWindow(model)));
    expect(windowSize(model)).toBe(1);
    expect(model.left).toBe(model.right);
  });
});

describe("slidingWindowStatus", () => {
  it("reports the range, size, sum and elements", () => {
    expect(slidingWindowStatus(createSlidingWindowModel())).toBe(
      "Window [0..2] · size 3 · sum 10 · [2, 7, 1]",
    );
  });
});

describe("resetSlidingWindow", () => {
  it("restores the initial window", () => {
    expect(resetSlidingWindow()).toEqual(createSlidingWindowModel());
  });
});
