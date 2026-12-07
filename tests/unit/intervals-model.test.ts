import { describe, expect, it } from "vitest";

import {
  mergeSteps,
  randomIntervals,
  sortIntervals,
  type Interval,
} from "@/widgets/dsa/intervals-model";

describe("randomIntervals", () => {
  it("is deterministic for a given seed", () => {
    expect(randomIntervals(42)).toEqual(randomIntervals(42));
  });

  it("produces different sets for different seeds", () => {
    expect(randomIntervals(1)).not.toEqual(randomIntervals(2));
  });

  it("generates 5 to 7 valid, bounded intervals", () => {
    for (let seed = 0; seed < 20; seed += 1) {
      const intervals = randomIntervals(seed);
      expect(intervals.length).toBeGreaterThanOrEqual(5);
      expect(intervals.length).toBeLessThanOrEqual(7);
      for (const [start, end] of intervals) {
        expect(start).toBeLessThan(end);
        expect(end).toBeLessThanOrEqual(20);
      }
    }
  });
});

describe("mergeSteps", () => {
  const input: Interval[] = [
    [1, 3],
    [2, 6],
    [8, 10],
    [9, 12],
    [15, 18],
  ];

  it("merges overlapping intervals into the canonical result", () => {
    const steps = mergeSteps(input);
    expect(steps.at(-1)?.merged).toEqual([
      [1, 6],
      [8, 12],
      [15, 18],
    ]);
  });

  it("emits one snapshot per input interval", () => {
    expect(mergeSteps(input).length).toBe(input.length);
  });

  it("labels each interval's action correctly", () => {
    expect(mergeSteps(input).map((s) => s.action)).toEqual([
      "start",
      "extend",
      "new",
      "extend",
      "new",
    ]);
  });

  it("sorts intervals by start before merging", () => {
    const unsorted: Interval[] = [
      [8, 10],
      [1, 3],
      [2, 6],
    ];
    expect(sortIntervals(unsorted)).toEqual([
      [1, 3],
      [2, 6],
      [8, 10],
    ]);
  });

  it("leaves disjoint intervals untouched", () => {
    const disjoint: Interval[] = [
      [1, 2],
      [4, 5],
    ];
    expect(mergeSteps(disjoint).at(-1)?.merged).toEqual(disjoint);
  });
});
