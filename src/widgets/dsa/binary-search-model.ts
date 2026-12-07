/*
  Pure state model for the Binary Search visualiser (Chapter 4). Repeatedly
  halves a sorted array, tracking low / mid / high and the eliminated half each
  step. Kept free of React so every step is unit-testable; the component is a
  thin shell over these functions.
*/

export const BINARY_SEARCH_DATA: readonly number[] = [
  2, 5, 8, 12, 16, 23, 38, 42, 56, 67, 78, 91,
];
export const DEFAULT_TARGET = 42;

export interface BinarySearchModel {
  values: readonly number[];
  target: number;
  low: number;
  high: number;
  /** The current midpoint, or null before the first step / once finished. */
  mid: number | null;
  found: boolean;
  done: boolean;
  /** Indices ruled out of the search so far. */
  eliminated: ReadonlySet<number>;
}

export function createBinarySearchModel(
  target: number = DEFAULT_TARGET,
): BinarySearchModel {
  return {
    values: BINARY_SEARCH_DATA,
    target,
    low: 0,
    high: BINARY_SEARCH_DATA.length - 1,
    mid: null,
    found: false,
    done: false,
    eliminated: new Set<number>(),
  };
}

/** Advance one comparison: inspect mid, discard the impossible half. */
export function stepBinarySearch(model: BinarySearchModel): BinarySearchModel {
  if (model.found || model.done) return model;

  let low = model.low;
  let high = model.high;
  const eliminated = new Set(model.eliminated);

  if (model.mid !== null) {
    const atMid = model.values[model.mid] ?? 0;
    if (atMid < model.target) {
      for (let i = low; i <= model.mid; i++) eliminated.add(i);
      low = model.mid + 1;
    } else if (atMid > model.target) {
      for (let i = model.mid; i <= high; i++) eliminated.add(i);
      high = model.mid - 1;
    }
  }

  if (low > high) {
    return { ...model, low, high, mid: null, done: true, eliminated };
  }

  const mid = low + Math.floor((high - low) / 2);
  const found = (model.values[mid] ?? 0) === model.target;
  return { ...model, low, high, mid, found, eliminated };
}

export function resetBinarySearch(target: number): BinarySearchModel {
  return createBinarySearchModel(target);
}

export function binarySearchStatus(model: BinarySearchModel): string {
  const { target, low, high, mid, values } = model;
  if (model.found && mid !== null) {
    return `Found ${String(target)} at index ${String(mid)}.`;
  }
  if (model.done) {
    return `${String(target)} is not in the array.`;
  }
  if (mid === null) {
    return `low=${String(low)} high=${String(high)} · press Step to begin`;
  }
  const atMid = values[mid] ?? 0;
  const hint =
    atMid < target
      ? ` ${String(atMid)} < ${String(target)} → search right half`
      : atMid > target
        ? ` ${String(atMid)} > ${String(target)} → search left half`
        : "";
  return `low=${String(low)} high=${String(high)} mid=${String(mid)} · arr[${String(mid)}]=${String(atMid)}${hint}`;
}
