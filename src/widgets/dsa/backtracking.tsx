"use client";

import { RotateCcw } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useSanctionedEffect } from "@/lib/effects/use-sanctioned-effect";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  backtrackingStatus,
  decisionTreeLayout,
  generateSubsetSteps,
  type BacktrackingStep,
  type DecisionNode,
} from "./backtracking-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";
const STEP_MS = 600;
const PAD_X = 62;
const PAD_Y = 62;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function label(path: number[]): string {
  return path.length === 0 ? "{ }" : `{${path.join(",")}}`;
}

interface BacktrackingView {
  step: BacktrackingStep | null;
  revealed: Set<string>;
  currentKey: string | null;
  collectedKeys: Set<string>;
}

function deriveView(
  steps: BacktrackingStep[],
  current: number,
): BacktrackingView {
  const step = current > 0 ? (steps[current - 1] ?? null) : null;
  const revealed = new Set(
    steps
      .slice(0, current)
      .filter((s) => s.type !== "unchoose")
      .map((s) => s.path.join(",")),
  );
  return {
    step,
    revealed,
    currentKey: step ? step.path.join(",") : null,
    collectedKeys: new Set((step?.collected ?? []).map((c) => c.join(","))),
  };
}

function circleClass(isCurrent: boolean, isCollected: boolean): string {
  if (isCurrent) return "fill-primary stroke-primary";
  if (isCollected) return "fill-primary/10 stroke-primary";
  return "fill-background stroke-border";
}

function BacktrackingSvg({
  nodes,
  view,
}: {
  nodes: DecisionNode[];
  view: BacktrackingView;
}): ReactNode {
  const shown = nodes.filter((n) => view.revealed.has(n.key));
  const maxX = Math.max(0, ...shown.map((n) => n.x));
  const maxDepth = Math.max(0, ...shown.map((n) => n.depth));
  const cx = (n: DecisionNode): number => n.x * PAD_X + PAD_X;
  const cy = (n: DecisionNode): number => n.depth * PAD_Y + 24;
  const byKey = (key: string): DecisionNode | undefined =>
    nodes.find((n) => n.key === key);

  return (
    <svg
      viewBox={`0 0 ${String((maxX + 1) * PAD_X + 60)} ${String((maxDepth + 1) * PAD_Y + 20)}`}
      className="h-auto w-full"
      role="img"
      aria-label="Subset decision tree"
    >
      {shown.map((node) => {
        const parent =
          node.parentKey === null ? undefined : byKey(node.parentKey);
        if (!parent || !view.revealed.has(parent.key)) return null;
        return (
          <line
            key={`e${node.key}`}
            x1={cx(parent)}
            y1={cy(parent)}
            x2={cx(node)}
            y2={cy(node)}
            className="stroke-border"
            strokeWidth={1.5}
          />
        );
      })}
      {shown.map((node) => {
        const isCurrent = node.key === view.currentKey;
        return (
          <g key={`n${node.key}`}>
            <circle
              cx={cx(node)}
              cy={cy(node)}
              r={18}
              strokeWidth={2}
              className={cn(
                "transition-colors duration-200 motion-reduce:transition-none",
                circleClass(isCurrent, view.collectedKeys.has(node.key)),
              )}
            />
            <text
              x={cx(node)}
              y={cy(node) + 4}
              textAnchor="middle"
              className={cn(
                "font-mono text-[0.6rem]",
                isCurrent ? "fill-primary-foreground" : "fill-foreground",
              )}
            >
              {label(node.path)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

interface ControlProps {
  hasSteps: boolean;
  atEnd: boolean;
  playing: boolean;
  onGenerate: () => void;
  onStep: () => void;
  onAuto: () => void;
  onReset: () => void;
}

function Controls(props: ControlProps): ReactNode {
  return (
    <>
      <Button size="sm" className={PRESS} onClick={props.onGenerate}>
        Generate
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        disabled={!props.hasSteps || props.atEnd || props.playing}
        onClick={props.onStep}
      >
        Step
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        disabled={!props.hasSteps || props.atEnd}
        onClick={props.onAuto}
      >
        {props.playing ? "Pause" : "Auto"}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={PRESS}
        aria-label="Reset"
        onClick={props.onReset}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
    </>
  );
}

export default function BacktrackingWidget(): ReactNode {
  const [steps, setSteps] = useState<BacktrackingStep[]>([]);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const nodes = useMemo(() => decisionTreeLayout(), []);

  useSanctionedEffect(() => {
    if (!playing || steps.length === 0) return;
    const id = setInterval(() => {
      setCurrent((c) => {
        if (c + 1 >= steps.length) {
          setPlaying(false);
          return steps.length;
        }
        return c + 1;
      });
    }, STEP_MS);
    return () => {
      clearInterval(id);
    };
  }, [playing, steps]);

  const view = deriveView(steps, current);

  function onAuto(): void {
    if (prefersReducedMotion()) setCurrent(steps.length);
    else setPlaying((p) => !p);
  }

  return (
    <Visualiser
      title="Try it: generate every subset"
      description="Backtracking explores a decision tree: choose an element, recurse, then un-choose and try the next. Each node is a subset collected along the way."
      controls={
        <Controls
          hasSteps={steps.length > 0}
          atEnd={steps.length > 0 && current >= steps.length}
          playing={playing}
          onGenerate={() => {
            setSteps(generateSubsetSteps());
            setCurrent(0);
            setPlaying(false);
          }}
          onStep={() => setCurrent((c) => Math.min(c + 1, steps.length))}
          onAuto={onAuto}
          onReset={() => {
            setSteps([]);
            setCurrent(0);
            setPlaying(false);
          }}
        />
      }
      display={
        <div className="flex flex-col gap-3">
          <BacktrackingSvg nodes={nodes} view={view} />
          <div className="flex flex-wrap gap-1.5">
            {(view.step?.collected ?? []).map((subset, i) => (
              <span
                key={`${String(i)}:${subset.join(",")}`}
                className="rounded-md border border-primary/30 bg-primary/5 px-2 py-0.5 font-mono text-xs text-primary"
              >
                [{subset.join(", ")}]
              </span>
            ))}
          </div>
        </div>
      }
      status={backtrackingStatus(view.step)}
    />
  );
}
