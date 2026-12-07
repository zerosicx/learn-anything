"use client";

import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  MAX_VALUE,
  MIN_VALUE,
  createInitialModel,
  popValue,
  pushValue,
  resetModel,
  type ArrayModel,
} from "./dynamic-array-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";

function Cells({ model }: { model: ArrayModel }): ReactNode {
  if (model.values.length === 0) {
    return (
      <p className="py-2 text-sm text-muted-foreground">
        Empty. Push a value to begin.
      </p>
    );
  }
  return (
    <div className="flex flex-wrap items-end gap-2 py-2">
      {model.values.map((value, index) => (
        <div
          key={`${String(index)}:${String(value)}`}
          className={cn(
            "viz-cell flex size-12 flex-col items-center justify-center rounded-lg border bg-background font-mono text-sm",
            index === model.highlight
              ? "border-primary text-primary"
              : "border-border text-foreground",
          )}
        >
          <span>{value}</span>
          <span className="text-[0.625rem] text-muted-foreground">{index}</span>
        </div>
      ))}
    </div>
  );
}

export default function DynamicArrayWidget(): ReactNode {
  const [model, setModel] = useState<ArrayModel>(createInitialModel);
  const [draft, setDraft] = useState("16");

  function handlePush(): void {
    const parsed = Number.parseInt(draft, 10);
    const value = Number.isNaN(parsed) ? 0 : parsed;
    setModel((current) => pushValue(current, value));
    setDraft(String(Math.min(value + 1, MAX_VALUE)));
  }

  function handleReset(): void {
    setModel(resetModel());
    setDraft("16");
  }

  const status =
    `Length ${String(model.values.length)} · capacity ${String(model.capacity)}` +
    (model.resized ? " · array doubled to fit" : "");

  const controls = (
    <>
      <input
        type="number"
        inputMode="numeric"
        min={MIN_VALUE}
        max={MAX_VALUE}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        aria-label="Value to push"
        className="h-9 w-16 rounded-lg border border-input bg-background px-2 text-center font-mono text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
      <Button size="sm" className={PRESS} onClick={handlePush}>
        Push
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        onClick={() => setModel(popValue)}
      >
        Pop
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={PRESS}
        aria-label="Reset"
        onClick={handleReset}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
    </>
  );

  return (
    <Visualiser
      title="Try it: push and pop"
      description="Push values until the array is full and watch it double in size. Each cell is one element."
      controls={controls}
      display={<Cells model={model} />}
      status={status}
    />
  );
}
