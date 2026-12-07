/*
  Pure model for the Intervals "merge intervals" visualiser. `randomIntervals`
  is a deterministic seeded generator (so "New Intervals" produces a fresh-but-
  reproducible set and the demo stays testable), and `mergeSteps` records one
  snapshot per processed interval. Both are React-free and unit-testable.
*/

export type Interval = [number, number];

export type MergeAction = "start" | "extend" | "new";

export interface MergeStep {
  index: number;
  current: Interval;
  merged: Interval[];
  action: MergeAction;
  message: string;
}

const MAX_END = 20;

/** Deterministic 0..1 generator (mulberry32) so a seed reproduces a set. */
function rng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomIntervals(seed: number): Interval[] {
  const next = rng(seed);
  const count = 5 + Math.floor(next() * 3);
  const result: Interval[] = [];
  for (let i = 0; i < count; i += 1) {
    const start = Math.floor(next() * 16);
    const end = start + 1 + Math.floor(next() * 5);
    result.push([start, Math.min(end, MAX_END)]);
  }
  return result;
}

export function sortIntervals(intervals: readonly Interval[]): Interval[] {
  return [...intervals]
    .map((iv): Interval => [iv[0], iv[1]])
    .sort((a, b) => a[0] - b[0]);
}

function describe(
  action: MergeAction,
  current: Interval,
  last: Interval,
): string {
  const now = `[${String(current[0])},${String(current[1])}]`;
  if (action === "start") return `Start with ${now}.`;
  if (action === "new") return `${now} has no overlap → new merged interval.`;
  return `${now} overlaps → extend to [${String(last[0])},${String(last[1])}].`;
}

export function mergeSteps(sorted: readonly Interval[]): MergeStep[] {
  const steps: MergeStep[] = [];
  const merged: Interval[] = [];

  sorted.forEach((iv, index) => {
    const current: Interval = [iv[0], iv[1]];
    const last = merged.at(-1);
    let action: MergeAction;
    if (last === undefined) {
      merged.push([current[0], current[1]]);
      action = "start";
    } else if (current[0] <= last[1]) {
      last[1] = Math.max(last[1], current[1]);
      action = "extend";
    } else {
      merged.push([current[0], current[1]]);
      action = "new";
    }
    const tail = merged.at(-1) ?? current;
    steps.push({
      index,
      current,
      merged: merged.map((m): Interval => [m[0], m[1]]),
      action,
      message: describe(action, current, tail),
    });
  });

  return steps;
}
