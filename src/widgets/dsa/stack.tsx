"use client";

import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  MAX_VALUE,
  MIN_VALUE,
  createStackModel,
  popStack,
  pushStack,
  resetStack,
  stackStatus,
  topIndex,
  type StackModel,
} from "./stack-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";

function Blocks({ model }: { model: StackModel }): ReactNode {
  if (model.values.length === 0) {
    return (
      <p className="py-2 text-sm text-muted-foreground">
        Stack is empty. Push a value.
      </p>
    );
  }
  const top = topIndex(model);
  return (
    <div className="flex flex-col-reverse items-start gap-1.5 py-2">
      {model.values.map((value, index) => (
        <div
          key={`${String(index)}:${String(value)}`}
          className={cn(
            "viz-cell flex h-10 w-32 items-center justify-between rounded-lg border px-3 font-mono text-sm",
            index === top
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background text-foreground",
          )}
        >
          <span>{value}</span>
          {index === top ? (
            <span className="text-[0.625rem] font-medium opacity-90">top</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default function StackWidget(): ReactNode {
  const [model, setModel] = useState<StackModel>(createStackModel);
  const [draft, setDraft] = useState("5");

  function handlePush(): void {
    const parsed = Number.parseInt(draft, 10);
    const value = Number.isNaN(parsed) ? 0 : parsed;
    setModel((current) => pushStack(current, value));
    setDraft(String(Math.min(value + 1, MAX_VALUE)));
  }

  function handleReset(): void {
    setModel(resetStack());
    setDraft("5");
  }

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
        onClick={() => setModel(popStack)}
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
      description="A stack is last-in, first-out. Push adds to the top; pop removes from the top; peek reads it without removing."
      controls={controls}
      display={<Blocks model={model} />}
      status={stackStatus(model)}
    />
  );
}
