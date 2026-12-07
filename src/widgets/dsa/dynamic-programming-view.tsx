"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import {
  type FibNode,
  type FibStepType,
  type FibView,
  type Point,
} from "./dynamic-programming-model";

const PAD_X = 58;
const PAD_Y = 56;

function fibNodeClass(
  node: FibNode,
  isCurrent: boolean,
  type: FibStepType | undefined,
): string {
  if (isCurrent && type === "call") return "fill-primary stroke-primary";
  if (isCurrent && type === "cached") return "fill-primary/25 stroke-primary";
  if (isCurrent) return "fill-primary/10 stroke-primary";
  if (node.cached) return "fill-primary/15 stroke-primary/60";
  if (node.result !== null) return "fill-muted stroke-border";
  return "fill-background stroke-border";
}

function FibNodeGlyph({
  node,
  x,
  y,
  isCurrent,
  stepType,
}: {
  node: FibNode;
  x: number;
  y: number;
  isCurrent: boolean;
  stepType: FibStepType | undefined;
}): ReactNode {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={18}
        strokeWidth={2}
        className={cn(
          "transition-colors duration-200 motion-reduce:transition-none",
          fibNodeClass(node, isCurrent, stepType),
        )}
      />
      <text
        x={x}
        y={y + 4}
        textAnchor="middle"
        className={cn(
          "font-mono text-[0.62rem]",
          isCurrent && stepType === "call"
            ? "fill-primary-foreground"
            : "fill-foreground",
        )}
      >
        f({node.val})
      </text>
      {node.result !== null ? (
        <text
          x={x}
          y={y + 32}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-[0.55rem]"
        >
          = {node.result}
        </text>
      ) : null}
    </g>
  );
}

export function FibTree({
  nodes,
  positions,
  view,
}: {
  nodes: FibNode[];
  positions: Map<number, Point>;
  view: FibView;
}): ReactNode {
  const shown = nodes.filter((n) => view.visibleIds.has(n.id));
  const pts = shown
    .map((n) => positions.get(n.id))
    .filter((p) => p !== undefined);
  const maxX = Math.max(0, ...pts.map((p) => p.x));
  const maxY = Math.max(0, ...pts.map((p) => p.y));
  const width = Math.max(360, maxX * PAD_X + 80);
  const height = (maxY + 1) * PAD_Y + 30;
  const offsetX = (width - maxX * PAD_X) / 2;
  const cx = (p: Point): number => p.x * PAD_X + offsetX;
  const cy = (p: Point): number => p.y * PAD_Y + 26;

  return (
    <svg
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      className="h-auto w-full"
      role="img"
      aria-label="Fibonacci call tree"
    >
      {shown.map((node) => {
        const self = positions.get(node.id);
        const parent = positions.get(node.parentId);
        if (!self || !parent || !view.visibleIds.has(node.parentId))
          return null;
        return (
          <line
            key={`e${String(node.id)}`}
            x1={cx(parent)}
            y1={cy(parent)}
            x2={cx(self)}
            y2={cy(self)}
            className="stroke-border"
            strokeWidth={1.5}
          />
        );
      })}
      {shown.map((node) => {
        const p = positions.get(node.id);
        if (!p) return null;
        return (
          <FibNodeGlyph
            key={`n${String(node.id)}`}
            node={node}
            x={cx(p)}
            y={cy(p)}
            isCurrent={node.id === view.currentId}
            stepType={view.step?.type}
          />
        );
      })}
    </svg>
  );
}

export function MemoTable({ view }: { view: FibView }): ReactNode {
  const keys = Object.keys(view.memo)
    .map(Number)
    .sort((a, b) => a - b);
  if (keys.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {keys.map((k) => {
        const isNew = view.prevMemo[k] === undefined;
        return (
          <span
            key={k}
            className={cn(
              "rounded-md border px-2 py-0.5 font-mono text-xs",
              isNew
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-muted text-muted-foreground",
            )}
          >
            f({k})={view.memo[k]}
          </span>
        );
      })}
    </div>
  );
}
