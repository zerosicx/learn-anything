"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useSanctionedEffect } from "@/lib/effects/use-sanctioned-effect";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  mergeSteps,
  randomIntervals,
  sortIntervals,
  type Interval,
  type MergeStep,
} from "./intervals-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";
const STEP_MS = 900;
const PAD_LEFT = 40;
const SCALE = 28;
const LINE_Y = 180;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function rectClass(current: boolean, processed: boolean): string {
  if (current) return "fill-foreground";
  if (processed) return "fill-muted-foreground/30";
  return "fill-muted-foreground";
}

function SortedBars({
  sorted,
  stepIdx,
}: {
  sorted: Interval[];
  stepIdx: number;
}): ReactNode {
  return (
    <>
      {sorted.map((iv, idx) => {
        const x = PAD_LEFT + iv[0] * SCALE;
        const w = (iv[1] - iv[0]) * SCALE;
        const y = 20 + (idx % 4) * 30;
        const current = idx === stepIdx - 1;
        return (
          <g key={`s${String(idx)}`}>
            <rect
              x={x}
              y={y}
              width={w}
              height={22}
              rx={4}
              className={cn(
                rectClass(current, idx < stepIdx),
                current && "stroke-primary",
              )}
              strokeWidth={current ? 2 : 0}
            />
            <text
              x={x + w / 2}
              y={y + 15}
              textAnchor="middle"
              className="fill-background font-mono text-[0.55rem]"
            >
              [{iv[0]},{iv[1]}]
            </text>
          </g>
        );
      })}
    </>
  );
}

function MergedBars({ merged }: { merged: Interval[] }): ReactNode {
  return (
    <>
      {merged.length > 0 ? (
        <text
          x={PAD_LEFT}
          y={LINE_Y - 48}
          className="fill-primary text-[0.6rem] font-medium"
        >
          Merged:
        </text>
      ) : null}
      {merged.map((iv, idx) => {
        const x = PAD_LEFT + iv[0] * SCALE;
        const w = (iv[1] - iv[0]) * SCALE;
        return (
          <g key={`m${String(idx)}`}>
            <rect
              x={x}
              y={LINE_Y - 38}
              width={w}
              height={24}
              rx={5}
              className="fill-primary"
            />
            <text
              x={x + w / 2}
              y={LINE_Y - 22}
              textAnchor="middle"
              className="fill-primary-foreground font-mono text-[0.6rem] font-medium"
            >
              [{iv[0]},{iv[1]}]
            </text>
          </g>
        );
      })}
    </>
  );
}

function IntervalsSvg({
  sorted,
  steps,
  stepIdx,
}: {
  sorted: Interval[];
  steps: MergeStep[];
  stepIdx: number;
}): ReactNode {
  const merged = stepIdx > 0 ? (steps[stepIdx - 1]?.merged ?? []) : [];
  const maxVal = Math.max(20, ...sorted.flat(), ...merged.flat()) + 1;
  const width = PAD_LEFT * 2 + maxVal * SCALE;
  const ticks = Array.from(
    { length: Math.floor(maxVal / 2) + 1 },
    (_, i) => i * 2,
  );

  return (
    <svg
      viewBox={`0 0 ${String(width)} 210`}
      className="h-auto w-full"
      role="img"
      aria-label="Intervals on a number line"
    >
      <line
        x1={PAD_LEFT}
        y1={LINE_Y}
        x2={PAD_LEFT + maxVal * SCALE}
        y2={LINE_Y}
        className="stroke-border"
        strokeWidth={1.5}
      />
      {ticks.map((t) => (
        <text
          key={t}
          x={PAD_LEFT + t * SCALE}
          y={LINE_Y + 16}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-[0.55rem]"
        >
          {t}
        </text>
      ))}
      <SortedBars sorted={sorted} stepIdx={stepIdx} />
      <MergedBars merged={merged} />
    </svg>
  );
}

export default function IntervalsWidget(): ReactNode {
  const [seed, setSeed] = useState(7);
  const [sorted, setSorted] = useState<Interval[]>(() =>
    sortIntervals(randomIntervals(7)),
  );
  const [steps, setSteps] = useState<MergeStep[]>(() =>
    mergeSteps(sortIntervals(randomIntervals(7))),
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useSanctionedEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setStepIdx((i) => {
        if (i + 1 >= steps.length) {
          setPlaying(false);
          return steps.length;
        }
        return i + 1;
      });
    }, STEP_MS);
    return () => {
      clearInterval(id);
    };
  }, [playing, steps]);

  function regenerate(): void {
    const nextSeed = seed + 1;
    const nextSorted = sortIntervals(randomIntervals(nextSeed));
    setSeed(nextSeed);
    setSorted(nextSorted);
    setSteps(mergeSteps(nextSorted));
    setStepIdx(0);
    setPlaying(false);
  }

  function autoMerge(): void {
    if (prefersReducedMotion()) setStepIdx(steps.length);
    else setPlaying((p) => !p);
  }

  const atEnd = stepIdx >= steps.length;
  const status = atEnd
    ? `Done: ${String(sorted.length)} intervals merged into ${String(steps.at(-1)?.merged.length ?? 0)}.`
    : stepIdx === 0
      ? `Sorted ${String(sorted.length)} intervals by start. Merge step by step.`
      : (steps[stepIdx - 1]?.message ?? "");

  return (
    <Visualiser
      title="Try it: merge intervals"
      description="Sort by start, then sweep left to right: each interval either extends the current run or opens a new one."
      controls={
        <>
          <Button size="sm" className={PRESS} onClick={regenerate}>
            New Intervals
          </Button>
          <Button
            size="sm"
            variant="outline"
            className={PRESS}
            disabled={atEnd || playing}
            onClick={() => setStepIdx((i) => Math.min(i + 1, steps.length))}
          >
            Merge Step
          </Button>
          <Button
            size="sm"
            variant="outline"
            className={PRESS}
            disabled={atEnd}
            onClick={autoMerge}
          >
            {playing ? "Pause" : "Auto Merge"}
          </Button>
        </>
      }
      display={<IntervalsSvg sorted={sorted} steps={steps} stepIdx={stepIdx} />}
      status={status}
    />
  );
}
