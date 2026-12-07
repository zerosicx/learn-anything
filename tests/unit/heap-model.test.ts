import { describe, expect, it } from "vitest";

import {
  HEAP_SEED,
  createHeap,
  extractMinFrames,
  insertFrames,
  isMinHeap,
} from "@/widgets/dsa/heap-model";

function finalHeap(frames: ReturnType<typeof insertFrames>): number[] {
  const last = frames.at(-1);
  if (!last) throw new Error("no frames");
  return last.heap;
}

describe("createHeap", () => {
  it("seeds a valid min-heap", () => {
    expect(createHeap()).toEqual([...HEAP_SEED]);
    expect(isMinHeap(createHeap())).toBe(true);
  });
});

describe("insertFrames", () => {
  it("adds the value and keeps the heap valid", () => {
    const frames = insertFrames(createHeap(), 1);
    const heap = finalHeap(frames);
    expect(heap).toHaveLength(HEAP_SEED.length + 1);
    expect(heap).toContain(1);
    expect(isMinHeap(heap)).toBe(true);
  });

  it("bubbles a small value up to the root", () => {
    const heap = finalHeap(insertFrames(createHeap(), 1));
    expect(heap[0]).toBe(1);
  });

  it("starts by highlighting the newly appended slot", () => {
    const frames = insertFrames(createHeap(), 1);
    expect(frames[0]?.highlight).toEqual([HEAP_SEED.length]);
  });
});

describe("extractMinFrames", () => {
  it("removes the root and keeps the heap valid", () => {
    const frames = extractMinFrames(createHeap());
    const heap = finalHeap(frames);
    expect(heap).toHaveLength(HEAP_SEED.length - 1);
    expect(heap).not.toContain(5);
    expect(isMinHeap(heap)).toBe(true);
    expect(heap[0]).toBe(8);
  });

  it("handles a single-element heap", () => {
    expect(finalHeap(extractMinFrames([7]))).toEqual([]);
  });
});
