"use client";

import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useSanctionedEffect } from "@/lib/effects/use-sanctioned-effect";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  TRAVERSAL_LABELS,
  traversalOrder,
  type TraversalType,
} from "./tree-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";
const STEP_MS = 600;

const POSITIONS: Record<number, { x: number; y: number }> = {
  10: { x: 260, y: 36 },
  5: { x: 150, y: 112 },
  15: { x: 370, y: 112 },
  3: { x: 90, y: 188 },
  7: { x: 210, y: 188 },
  12: { x: 310, y: 188 },
  20: { x: 430, y: 188 },
  1: { x: 40, y: 262 },
};
const EDGES: ReadonlyArray<readonly [number, number]> = [
  [10, 5],
  [10, 15],
  [5, 3],
  [5, 7],
  [3, 1],
  [15, 12],
  [15, 20],
];
const TRAVERSALS: readonly TraversalType[] = [
  "inorder",
  "preorder",
  "postorder",
  "levelorder",
];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function TreeSvg({
  order,
  step,
}: {
  order: number[];
  step: number;
}): ReactNode {
  const visited = new Set(order.slice(0, step));
  const current = step > 0 ? order[step - 1] : null;
  return (
    <svg
      viewBox="0 0 500 300"
      className="h-auto w-full"
      role="img"
      aria-label="Binary search tree"
    >
      {EDGES.map(([from, to]) => {
        const a = POSITIONS[from];
        const b = POSITIONS[to];
        if (!a || !b) return null;
        return (
          <line
            key={`${String(from)}-${String(to)}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            className="stroke-border"
            strokeWidth={2}
          />
        );
      })}
      {Object.entries(POSITIONS).map(([key, pos]) => {
        const val = Number(key);
        const isCurrent = val === current;
        const isVisited = visited.has(val);
        return (
          <g
            key={key}
            className="transition-colors duration-200 motion-reduce:transition-none"
          >
            <circle
              cx={pos.x}
              cy={pos.y}
              r={19}
              className={cn(
                "transition-colors duration-200 motion-reduce:transition-none",
                isCurrent
                  ? "fill-primary stroke-primary"
                  : isVisited
                    ? "fill-primary/10 stroke-primary"
                    : "fill-background stroke-border",
              )}
              strokeWidth={2}
            />
            <text
              x={pos.x}
              y={pos.y + 5}
              textAnchor="middle"
              className={cn(
                "font-mono text-[0.8rem]",
                isCurrent
                  ? "fill-primary-foreground"
                  : isVisited
                    ? "fill-primary"
                    : "fill-foreground",
              )}
            >
              {val}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function TreeWidget(): ReactNode {
  const [order, setOrder] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [label, setLabel] = useState("");

  useSanctionedEffect(() => {
    if (!playing || order.length === 0) return;
    const id = setInterval(() => {
      setStep((s) => {
        const next = s + 1;
        if (next >= order.length) {
          setPlaying(false);
          return order.length;
        }
        return next;
      });
    }, STEP_MS);
    return () => {
      clearInterval(id);
    };
  }, [playing, order]);

  function runTraversal(type: TraversalType): void {
    const ord = traversalOrder(type);
    setOrder(ord);
    setLabel(TRAVERSAL_LABELS[type]);
    if (prefersReducedMotion()) {
      setStep(ord.length);
      setPlaying(false);
    } else {
      setStep(0);
      setPlaying(true);
    }
  }

  function reset(): void {
    setPlaying(false);
    setOrder([]);
    setStep(0);
    setLabel("");
  }

  const status =
    order.length === 0
      ? "Pick a traversal to walk the tree."
      : `${label}: ${order.slice(0, step).join(", ")}`;

  const controls = (
    <>
      {TRAVERSALS.map((type) => (
        <Button
          key={type}
          size="sm"
          variant={type === "inorder" ? "default" : "outline"}
          className={PRESS}
          onClick={() => runTraversal(type)}
        >
          {TRAVERSAL_LABELS[type]}
        </Button>
      ))}
      <Button
        size="sm"
        variant="ghost"
        className={PRESS}
        aria-label="Reset"
        onClick={reset}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
    </>
  );

  return (
    <Visualiser
      title="Try it: traverse the tree"
      description="Depth-first (inorder, preorder, postorder) and breadth-first (level-order) each visit every node in a different sequence."
      controls={controls}
      display={<TreeSvg order={order} step={step} />}
      status={status}
    />
  );
}
