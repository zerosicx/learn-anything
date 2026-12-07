/*
  Pure model for the Min-Heap / Priority Queue visualiser (Chapter 9). Insert
  bubbles a value up; extract-min moves the last value to the root and bubbles
  it down. Each operation returns the sequence of frames so the component can
  animate the swaps. Kept free of React and unit-testable.
*/

export const HEAP_SEED: readonly number[] = [5, 12, 8, 15, 20, 10];

export interface HeapFrame {
  heap: number[];
  /** Indices to highlight for this frame (the nodes being compared/swapped). */
  highlight: number[];
}

export function createHeap(): number[] {
  return [...HEAP_SEED];
}

const parentOf = (i: number): number => Math.floor((i - 1) / 2);

function frame(heap: number[], highlight: number[]): HeapFrame {
  return { heap: [...heap], highlight: [...highlight] };
}

/** Frames for inserting `value`: append, then bubble up toward the root. */
export function insertFrames(
  source: readonly number[],
  value: number,
): HeapFrame[] {
  const heap = [...source, value];
  let i = heap.length - 1;
  const frames: HeapFrame[] = [frame(heap, [i])];

  while (i > 0) {
    const parent = parentOf(i);
    frames.push(frame(heap, [i, parent]));
    const child = heap[i];
    const up = heap[parent];
    if (child === undefined || up === undefined || child >= up) break;
    heap[i] = up;
    heap[parent] = child;
    frames.push(frame(heap, [parent]));
    i = parent;
  }
  frames.push(frame(heap, []));
  return frames;
}

function less(heap: number[], a: number, b: number): boolean {
  const left = heap[a];
  const right = heap[b];
  return left !== undefined && right !== undefined && left < right;
}

/** Index of the smaller of node `i`'s children (or `i` if it is smallest). */
function smallestChildIndex(heap: number[], i: number, n: number): number {
  let smallest = i;
  const left = 2 * i + 1;
  const right = 2 * i + 2;
  if (left < n && less(heap, left, smallest)) smallest = left;
  if (right < n && less(heap, right, smallest)) smallest = right;
  return smallest;
}

/** Frames for extracting the min: promote the last element, then bubble down. */
export function extractMinFrames(source: readonly number[]): HeapFrame[] {
  if (source.length === 0) return [frame([], [])];
  const heap = [...source];
  const last = heap.pop();
  if (heap.length === 0 || last === undefined) return [frame(heap, [])];

  heap[0] = last;
  let i = 0;
  const n = heap.length;
  const frames: HeapFrame[] = [frame(heap, [0])];

  for (;;) {
    const smallest = smallestChildIndex(heap, i, n);
    const highlight = [i, 2 * i + 1, 2 * i + 2].filter((k) => k < n);
    frames.push(frame(heap, highlight));
    if (smallest === i) break;

    const a = heap[i];
    const b = heap[smallest];
    if (a === undefined || b === undefined) break;
    heap[i] = b;
    heap[smallest] = a;
    frames.push(frame(heap, [smallest]));
    i = smallest;
  }
  frames.push(frame(heap, []));
  return frames;
}

export function isMinHeap(heap: readonly number[]): boolean {
  for (let i = 1; i < heap.length; i++) {
    const child = heap[i];
    const parent = heap[parentOf(i)];
    if (child !== undefined && parent !== undefined && child < parent)
      return false;
  }
  return true;
}
