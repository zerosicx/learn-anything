/*
  Pure state model for the Arrays & Hashing "dynamic array" visualiser. Kept
  free of React so the push/pop/resize transitions are unit-testable in
  isolation; the component is a thin shell over these functions.
*/

const INITIAL_VALUES: readonly number[] = [4, 8, 15, 16, 23];
export const MIN_VALUE = 0;
export const MAX_VALUE = 99;

export interface ArrayModel {
  /** The elements currently stored. */
  values: number[];
  /** Allocated slots — a power of two that doubles when the array fills up. */
  capacity: number;
  /** Index of the cell to highlight (the one just pushed), or null. */
  highlight: number | null;
  /** Whether the most recent push triggered a capacity doubling. */
  resized: boolean;
}

/** Smallest power of two that can hold `length` elements (minimum 1). */
function capacityFor(length: number): number {
  let capacity = 1;
  while (capacity < length) capacity *= 2;
  return capacity;
}

function clamp(value: number): number {
  return Math.max(MIN_VALUE, Math.min(MAX_VALUE, Math.round(value)));
}

export function createInitialModel(): ArrayModel {
  const values = [...INITIAL_VALUES];
  return {
    values,
    capacity: capacityFor(values.length),
    highlight: null,
    resized: false,
  };
}

export function pushValue(model: ArrayModel, value: number): ArrayModel {
  const full = model.values.length >= model.capacity;
  const capacity = full ? model.capacity * 2 : model.capacity;
  const values = [...model.values, clamp(value)];
  return { values, capacity, highlight: values.length - 1, resized: full };
}

export function popValue(model: ArrayModel): ArrayModel {
  if (model.values.length === 0) {
    return { ...model, highlight: null, resized: false };
  }
  return {
    values: model.values.slice(0, -1),
    capacity: model.capacity,
    highlight: null,
    resized: false,
  };
}

export function resetModel(): ArrayModel {
  return createInitialModel();
}
