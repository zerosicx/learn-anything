"use client";

import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  DEFAULT_TARGET,
  binarySearchStatus,
  createBinarySearchModel,
  resetBinarySearch,
  stepBinarySearch,
  type BinarySearchModel,
} from "./binary-search-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";

function boundLabel(model: BinarySearchModel, index: number): string {
  if (model.found && index === model.mid) return "found";
  if (model.done) return "";
  if (index === model.mid) return "mid";
  if (index === model.low && index === model.high) return "lo·hi";
  if (index === model.low) return "low";
  if (index === model.high) return "high";
  return "";
}

function Cells({ model }: { model: BinarySearchModel }): ReactNode {
  return (
    <div className="flex flex-wrap items-end gap-2 py-2">
      {model.values.map((value, index) => {
        const isMid = index === model.mid;
        return (
          <div
            key={`${String(index)}:${String(value)}`}
            className="flex flex-col items-center gap-1"
          >
            <span className="h-4 font-mono text-[0.625rem] font-semibold text-primary">
              {boundLabel(model, index)}
            </span>
            <div
              className={cn(
                "viz-cell flex size-11 flex-col items-center justify-center rounded-lg border bg-background font-mono text-sm",
                model.found && isMid
                  ? "border-primary bg-primary text-primary-foreground"
                  : isMid
                    ? "border-primary text-primary"
                    : "border-border text-foreground",
                model.eliminated.has(index) && "opacity-30",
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

export default function BinarySearchWidget(): ReactNode {
  const [target, setTarget] = useState(String(DEFAULT_TARGET));
  const [model, setModel] = useState<BinarySearchModel>(() =>
    createBinarySearchModel(),
  );

  function parseTarget(raw: string): number {
    const parsed = Number.parseInt(raw, 10);
    return Number.isNaN(parsed) ? DEFAULT_TARGET : parsed;
  }

  function handleTargetChange(raw: string): void {
    setTarget(raw);
    setModel(resetBinarySearch(parseTarget(raw)));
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
          aria-label="Target value"
          className="h-9 w-16 rounded-lg border border-input bg-background px-2 text-center font-mono text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
      </label>
      <Button
        size="sm"
        className={PRESS}
        disabled={finished}
        onClick={() => setModel(stepBinarySearch)}
      >
        Step
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={PRESS}
        aria-label="Reset"
        onClick={() => setModel(resetBinarySearch(parseTarget(target)))}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
    </>
  );

  return (
    <Visualiser
      title="Try it: halve the search space"
      description="Binary search checks the middle of a sorted array and discards the half that cannot contain the target."
      controls={controls}
      display={<Cells model={model} />}
      status={binarySearchStatus(model)}
    />
  );
}
