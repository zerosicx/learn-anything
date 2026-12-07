"use client";

import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useSanctionedEffect } from "@/lib/effects/use-sanctioned-effect";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  GRAPH_EDGES,
  GRAPH_NODES,
  TRAVERSAL_LABELS,
  traverse,
  type TraversalKind,
} from "./graph-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";
const STEP_MS = 650;
const NODE_R = 22;

const POSITIONS: Record<string, { x: number; y: number }> = {
  A: { x: 80, y: 60 },
  B: { x: 250, y: 40 },
  C: { x: 80, y: 200 },
  D: { x: 250, y: 200 },
  E: { x: 420, y: 120 },
  F: { x: 420, y: 250 },
};

const KINDS: readonly TraversalKind[] = ["dfs", "bfs"];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function trimmedEdge(from: string, to: string): Segment | null {
  const a = POSITIONS[from];
  const b = POSITIONS[to];
  if (!a || !b) return null;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  return {
    x1: a.x + ux * NODE_R,
    y1: a.y + uy * NODE_R,
    x2: b.x - ux * (NODE_R + 6),
    y2: b.y - uy * (NODE_R + 6),
  };
}

function GraphNode({
  name,
  pos,
  isCurrent,
  isVisited,
}: {
  name: string;
  pos: { x: number; y: number };
  isCurrent: boolean;
  isVisited: boolean;
}): ReactNode {
  return (
    <g>
      <circle
        cx={pos.x}
        cy={pos.y}
        r={NODE_R}
        strokeWidth={2}
        className={cn(
          "transition-colors duration-200 motion-reduce:transition-none",
          isCurrent
            ? "fill-primary stroke-primary"
            : isVisited
              ? "fill-primary/10 stroke-primary"
              : "fill-background stroke-border",
        )}
      />
      <text
        x={pos.x}
        y={pos.y + 5}
        textAnchor="middle"
        className={cn(
          "font-mono text-sm font-semibold",
          isCurrent
            ? "fill-primary-foreground"
            : isVisited
              ? "fill-primary"
              : "fill-foreground",
        )}
      >
        {name}
      </text>
    </g>
  );
}

function GraphSvg({
  order,
  step,
}: {
  order: string[];
  step: number;
}): ReactNode {
  const visited = new Set(order.slice(0, step));
  const current = step > 0 ? order[step - 1] : null;
  return (
    <svg
      viewBox="0 0 500 300"
      className="h-auto w-full"
      role="img"
      aria-label="Directed graph"
    >
      <defs>
        <marker
          id="graph-arrow"
          markerWidth={8}
          markerHeight={6}
          refX={7}
          refY={3}
          orient="auto"
        >
          <polygon points="0 0, 8 3, 0 6" className="fill-border" />
        </marker>
      </defs>
      {GRAPH_EDGES.map(([from, to]) => {
        const seg = trimmedEdge(from, to);
        if (!seg) return null;
        return (
          <line
            key={`${from}-${to}`}
            x1={seg.x1}
            y1={seg.y1}
            x2={seg.x2}
            y2={seg.y2}
            className="stroke-border"
            strokeWidth={2}
            markerEnd="url(#graph-arrow)"
          />
        );
      })}
      {GRAPH_NODES.map((name) => {
        const pos = POSITIONS[name];
        if (!pos) return null;
        return (
          <GraphNode
            key={name}
            name={name}
            pos={pos}
            isCurrent={name === current}
            isVisited={visited.has(name)}
          />
        );
      })}
    </svg>
  );
}

export default function GraphWidget(): ReactNode {
  const [order, setOrder] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [kind, setKind] = useState<TraversalKind | null>(null);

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

  function run(next: TraversalKind): void {
    const ord = traverse(next);
    setOrder(ord);
    setKind(next);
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
    setKind(null);
  }

  const visitedOrder = order.slice(0, step);
  const status =
    kind === null
      ? "Run DFS or BFS to watch nodes light up in visitation order."
      : step >= order.length && order.length > 0
        ? `${kind.toUpperCase()} complete: ${visitedOrder.join(" → ")}`
        : `${kind.toUpperCase()}: ${visitedOrder.join(" → ") || "…"}`;

  const controls = (
    <>
      {KINDS.map((k) => (
        <Button
          key={k}
          size="sm"
          variant={k === "dfs" ? "default" : "outline"}
          className={PRESS}
          onClick={() => run(k)}
        >
          {TRAVERSAL_LABELS[k]}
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
      title="Try it: DFS vs BFS"
      description="Depth-first dives down one branch before backtracking; breadth-first fans out level by level. Both start at node A."
      controls={controls}
      display={<GraphSvg order={order} step={step} />}
      status={status}
    />
  );
}
