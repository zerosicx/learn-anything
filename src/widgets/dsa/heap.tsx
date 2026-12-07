"use client";

import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useSanctionedEffect } from "@/lib/effects/use-sanctioned-effect";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  createHeap,
  extractMinFrames,
  insertFrames,
  type HeapFrame,
} from "./heap-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";
const STEP_MS = 480;
const WIDTH = 600;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function position(index: number): { x: number; y: number } {
  const level = Math.floor(Math.log2(index + 1));
  const posInLevel = index - (2 ** level - 1);
  const nodesInLevel = 2 ** level;
  const spacing = WIDTH / (nodesInLevel + 1);
  return { x: spacing * (posInLevel + 1), y: 36 + level * 62 };
}

function HeapSvg({ frame }: { frame: HeapFrame }): ReactNode {
  const n = frame.heap.length;
  const maxLevel = n > 0 ? Math.floor(Math.log2(n)) : 0;
  const height = (maxLevel + 1) * 62 + 30;
  const highlighted = new Set(frame.highlight);
  if (n === 0) {
    return (
      <p className="py-2 text-sm text-muted-foreground">
        Empty heap. Insert a value.
      </p>
    );
  }
  return (
    <svg
      viewBox={`0 0 ${String(WIDTH)} ${String(height)}`}
      className="h-auto w-full"
      role="img"
      aria-label="Binary min-heap"
    >
      {frame.heap.map((_, i) => {
        if (i === 0) return null;
        const parent = position(Math.floor((i - 1) / 2));
        const child = position(i);
        return (
          <line
            key={`e${String(i)}`}
            x1={parent.x}
            y1={parent.y}
            x2={child.x}
            y2={child.y}
            className="stroke-border"
            strokeWidth={2}
          />
        );
      })}
      {frame.heap.map((value, i) => {
        const pos = position(i);
        const on = highlighted.has(i);
        return (
          <g
            key={`n${String(i)}:${String(value)}`}
            className="transition-colors duration-200 motion-reduce:transition-none"
          >
            <circle
              cx={pos.x}
              cy={pos.y}
              r={19}
              strokeWidth={2}
              className={cn(
                "transition-colors",
                on
                  ? "fill-primary stroke-primary"
                  : i === 0
                    ? "fill-primary/10 stroke-primary"
                    : "fill-background stroke-border",
              )}
            />
            <text
              x={pos.x}
              y={pos.y + 5}
              textAnchor="middle"
              className={cn(
                "font-mono text-[0.8rem]",
                on
                  ? "fill-primary-foreground"
                  : i === 0
                    ? "fill-primary"
                    : "fill-foreground",
              )}
            >
              {value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function HeapWidget(): ReactNode {
  const [heap, setHeap] = useState<number[]>(createHeap);
  const [frames, setFrames] = useState<HeapFrame[]>([]);
  const [index, setIndex] = useState(0);

  useSanctionedEffect(() => {
    if (frames.length === 0) return;
    const atEnd = index >= frames.length - 1;
    const id = setTimeout(() => {
      if (atEnd) {
        const last = frames[frames.length - 1];
        if (last) setHeap(last.heap);
        setFrames([]);
        setIndex(0);
      } else {
        setIndex(index + 1);
      }
    }, STEP_MS);
    return () => {
      clearTimeout(id);
    };
  }, [frames, index]);

  function play(next: HeapFrame[]): void {
    if (prefersReducedMotion()) {
      const last = next.at(-1);
      if (last) setHeap(last.heap);
      return;
    }
    setFrames(next);
    setIndex(0);
  }

  const animating = frames.length > 0;
  const current: HeapFrame = animating
    ? (frames[index] ?? { heap, highlight: [] })
    : { heap, highlight: [] };

  const controls = (
    <>
      <Button
        size="sm"
        className={PRESS}
        disabled={animating}
        onClick={() =>
          play(insertFrames(heap, Math.floor(Math.random() * 50) + 1))
        }
      >
        Insert
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        disabled={animating || heap.length === 0}
        onClick={() => play(extractMinFrames(heap))}
      >
        Extract min
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={PRESS}
        disabled={animating}
        aria-label="Reset"
        onClick={() => setHeap(createHeap())}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
    </>
  );

  return (
    <Visualiser
      title="Try it: insert and extract-min"
      description="A min-heap keeps the smallest value at the root. Insert bubbles a value up; extract-min removes the root and sifts the last value down."
      controls={controls}
      display={<HeapSvg frame={current} />}
      status={`Heap [${current.heap.join(", ")}]`}
    />
  );
}
