"use client";

import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  DEFAULT_TARGET,
  createTwoPointersModel,
  resetTwoPointers,
  stepTwoPointers,
  twoPointersStatus,
  type TwoPointersModel,
} from "./two-pointers-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";

function pointerLabel(model: TwoPointersModel, index: number): string {
  if (index === model.left && index === model.right) return "L·R";
  if (index === model.left) return "L";
  if (index === model.right) return "R";
  return "";
}

function Cells({ model }: { model: TwoPointersModel }): ReactNode {
  const atPointer = (i: number): boolean =>
    i === model.left || i === model.right;
  return (
    <div className="flex flex-wrap items-end gap-2 py-2">
      {model.values.map((value, index) => {
        const active = atPointer(index);
        const faded = model.done && !model.found && !active;
        return (
          <div
            key={`${String(index)}:${String(value)}`}
            className="flex flex-col items-center gap-1"
          >
            <span className="h-4 font-mono text-[0.625rem] font-semibold text-primary">
              {pointerLabel(model, index)}
            </span>
            <div
              className={cn(
                "viz-cell flex size-12 flex-col items-center justify-center rounded-lg border bg-background font-mono text-sm",
                model.found && active
                  ? "border-primary bg-primary text-primary-foreground"
                  : active
                    ? "border-primary text-primary"
                    : "border-border text-foreground",
                faded && "opacity-40",
              )}
            >
              <span>{value}</span>
              <span className="text-[0.625rem] text-muted-foreground">
                {index}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function TwoPointersWidget(): ReactNode {
  const [target, setTarget] = useState(String(DEFAULT_TARGET));
  const [model, setModel] = useState<TwoPointersModel>(() =>
    createTwoPointersModel(),
  );

  function parseTarget(raw: string): number {
    const parsed = Number.parseInt(raw, 10);
    return Number.isNaN(parsed) ? DEFAULT_TARGET : parsed;
  }

  function handleTargetChange(raw: string): void {
    setTarget(raw);
    setModel(resetTwoPointers(parseTarget(raw)));
  }

  const finished = model.found || model.done;

  const controls = (
    <>
      <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
        Target
        <input
          type="number"
          inputMode="numeric"
          value={target}
          onChange={(event) => handleTargetChange(event.target.value)}
          aria-label="Target sum"
          className="h-9 w-16 rounded-lg border border-input bg-background px-2 text-center font-mono text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
      </label>
      <Button
        size="sm"
        className={PRESS}
        disabled={finished}
        onClick={() => setModel(stepTwoPointers)}
      >
        Step
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={PRESS}
        aria-label="Reset"
        onClick={() => setModel(resetTwoPointers(parseTarget(target)))}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
    </>
  );

  return (
    <Visualiser
      title="Try it: converge on a pair"
      description="Two pointers start at each end of a sorted array and move inward until they find a pair that sums to the target."
      controls={controls}
      display={<Cells model={model} />}
      status={twoPointersStatus(model)}
    />
  );
}
