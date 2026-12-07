"use client";

import { RotateCcw } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useSanctionedEffect } from "@/lib/effects/use-sanctioned-effect";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  FIB_OPTIONS,
  buildFib,
  deriveFibView,
  layoutFib,
  type FibRun,
  type Point,
} from "./dynamic-programming-model";
import { FibTree, MemoTable } from "./dynamic-programming-view";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";
const STEP_MS = 700;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

interface ControlProps {
  n: number;
  hasRun: boolean;
  atEnd: boolean;
  playing: boolean;
  onSelect: (n: number) => void;
  onRun: () => void;
  onStep: () => void;
  onAuto: () => void;
  onReset: () => void;
}

function Controls(props: ControlProps): ReactNode {
  return (
    <>
      <label className="flex items-center gap-1.5 text-sm font-medium">
        n =
        <select
          value={props.n}
          onChange={(e) => props.onSelect(Number(e.target.value))}
          aria-label="Value of n"
          className="h-9 rounded-lg border border-input bg-background px-2 font-mono text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {FIB_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <Button size="sm" className={PRESS} onClick={props.onRun}>
        Run Memoised
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        disabled={!props.hasRun || props.atEnd || props.playing}
        onClick={props.onStep}
      >
        Step
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        disabled={!props.hasRun || props.atEnd}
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

export default function DynamicProgrammingWidget(): ReactNode {
  const [n, setN] = useState(5);
  const [run, setRun] = useState<FibRun | null>(null);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);

  const positions = useMemo(
    () => (run ? layoutFib(run.nodes) : new Map<number, Point>()),
    [run],
  );
  const total = run?.steps.length ?? 0;

  useSanctionedEffect(() => {
    if (!playing || total === 0) return;
    const id = setInterval(() => {
      setCurrent((c) => {
        if (c + 1 >= total) {
          setPlaying(false);
          return total;
        }
        return c + 1;
      });
    }, STEP_MS);
    return () => {
      clearInterval(id);
    };
  }, [playing, total]);

  const view = deriveFibView(run, current);
  const atEnd = total > 0 && current >= total;

  function start(): void {
    const next = buildFib(n);
    setRun(next);
    setCurrent(0);
    setPlaying(false);
  }

  const status = atEnd
    ? `Done: fib(${String(n)}) = ${String(view.step?.result ?? 0)} with memoisation.`
    : (view.step?.message ??
      "Pick n, then Run Memoised to build the call tree.");

  return (
    <Visualiser
      title="Try it: Fibonacci memoisation"
      description="Each call either hits a base case, reuses a cached result, or computes fib(n-1) + fib(n-2). The memo table fills as the tree expands."
      controls={
        <Controls
          n={n}
          hasRun={run !== null}
          atEnd={atEnd}
          playing={playing}
          onSelect={setN}
          onRun={start}
          onStep={() => setCurrent((c) => Math.min(c + 1, total))}
          onAuto={() => {
            if (prefersReducedMotion()) setCurrent(total);
            else setPlaying((p) => !p);
          }}
          onReset={() => {
            setRun(null);
            setCurrent(0);
            setPlaying(false);
          }}
        />
      }
      display={
        run ? (
          <div className="flex flex-col gap-3">
            <FibTree nodes={run.nodes} positions={positions} view={view} />
            <MemoTable view={view} />
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Press Run Memoised to build the call tree.
          </p>
        )
      }
      status={status}
    />
  );
}
