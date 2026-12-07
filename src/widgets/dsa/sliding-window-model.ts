/*
  Pure state model for the Sliding Window visualiser (Chapter 5). A contiguous
  window over a fixed array that can slide, expand or contract. Kept free of
  React so the transitions are unit-testable; the component is a thin shell.
*/

export const SLIDING_WINDOW_DATA: readonly number[] = [
  2, 7, 1, 5, 3, 8, 4, 9, 6, 2,
];
const INITIAL_LEFT = 0;
const INITIAL_RIGHT = 2;

export interface SlidingWindowModel {
  values: readonly number[];
  left: number;
  right: number;
}

export function createSlidingWindowModel(): SlidingWindowModel {
  return {
    values: SLIDING_WINDOW_DATA,
    left: INITIAL_LEFT,
    right: INITIAL_RIGHT,
  };
}

const lastIndex = (model: SlidingWindowModel): number =>
  model.values.length - 1;

/** Move both edges one step right (the window keeps its size). */
export function slideWindow(model: SlidingWindowModel): SlidingWindowModel {
  if (model.right >= lastIndex(model)) return model;
  return { ...model, left: model.left + 1, right: model.right + 1 };
}

/** Grow the window by moving its right edge right. */
export function expandWindow(model: SlidingWindowModel): SlidingWindowModel {
  if (model.right >= lastIndex(model)) return model;
  return { ...model, right: model.right + 1 };
}

/** Shrink the window by moving its left edge right. */
export function contractWindow(model: SlidingWindowModel): SlidingWindowModel {
  if (model.left >= model.right) return model;
  return { ...model, left: model.left + 1 };
}

export function resetSlidingWindow(): SlidingWindowModel {
  return createSlidingWindowModel();
}

export function windowSize(model: SlidingWindowModel): number {
  return model.right - model.left + 1;
}

export function windowSum(model: SlidingWindowModel): number {
  let sum = 0;
  for (let i = model.left; i <= model.right; i++) sum += model.values[i] ?? 0;
  return sum;
}

export function windowElements(model: SlidingWindowModel): number[] {
  return model.values.slice(model.left, model.right + 1);
}

export function slidingWindowStatus(model: SlidingWindowModel): string {
  return `Window [${String(model.left)}..${String(model.right)}] · size ${String(windowSize(model))} · sum ${String(windowSum(model))} · [${windowElements(model).join(", ")}]`;
}
