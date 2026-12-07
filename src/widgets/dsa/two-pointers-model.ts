/*
  Pure state model for the Two Pointers visualiser (Chapter 2). A sorted array
  and two pointers converging from both ends to find a pair that sums to a
  target. Kept free of React so every step transition is unit-testable; the
  component is a thin shell over these functions.
*/

export const TWO_POINTERS_DATA: readonly number[] = [1, 3, 5, 7, 9, 11, 14, 18];
export const DEFAULT_TARGET = 14;

export interface TwoPointersModel {
  /** The sorted array being searched. */
  values: readonly number[];
  /** The pair sum we are looking for. */
  target: number;
  /** Left pointer index. */
  left: number;
  /** Right pointer index. */
  right: number;
  /** A pair summing to the target has been found. */
  found: boolean;
  /** The pointers have crossed with no pair found. */
  done: boolean;
}

export function createTwoPointersModel(
  target: number = DEFAULT_TARGET,
): TwoPointersModel {
  return {
    values: TWO_POINTERS_DATA,
    target,
    left: 0,
    right: TWO_POINTERS_DATA.length - 1,
    found: false,
    done: false,
  };
}

/** Advance one comparison: move the pointer that brings the sum toward target. */
export function stepTwoPointers(model: TwoPointersModel): TwoPointersModel {
  if (model.found || model.done) return model;

  const left = model.left;
  const right = model.right;
  const sum = (model.values[left] ?? 0) + (model.values[right] ?? 0);

  if (sum === model.target) {
    return { ...model, found: true };
  }

  const next =
    sum < model.target
      ? { ...model, left: left + 1 }
      : { ...model, right: right - 1 };

  if (next.left >= next.right) {
    return { ...next, done: true };
  }
  return next;
}

export function resetTwoPointers(target: number): TwoPointersModel {
  return createTwoPointersModel(target);
}

/** The live status line describing the current comparison or outcome. */
export function twoPointersStatus(model: TwoPointersModel): string {
  const { values, target, left, right } = model;
  if (model.found) {
    return `Found: nums[${String(left)}] + nums[${String(right)}] = ${String(values[left])} + ${String(values[right])} = ${String(target)}`;
  }
  if (model.done) {
    return `No pair sums to ${String(target)}.`;
  }
  const sum = (values[left] ?? 0) + (values[right] ?? 0);
  const hint =
    sum < target
      ? " < target → move L right"
      : sum > target
        ? " > target → move R left"
        : "";
  return `sum = nums[${String(left)}] + nums[${String(right)}] = ${String(values[left])} + ${String(values[right])} = ${String(sum)}${hint}`;
}
