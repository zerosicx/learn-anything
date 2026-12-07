"use client";

import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  contractWindow,
  createSlidingWindowModel,
  expandWindow,
  resetSlidingWindow,
  slideWindow,
  slidingWindowStatus,
  type SlidingWindowModel,
} from "./sliding-window-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";

function Cells({ model }: { model: SlidingWindowModel }): ReactNode {
  return (
    <div className="flex flex-wrap items-end gap-2 py-2">
      {model.values.map((value, index) => {
        const inWindow = index >= model.left && index <= model.right;
        return (
          <div
            key={`${String(index)}:${String(value)}`}
            className={cn(
              "viz-cell flex size-11 flex-col items-center justify-center rounded-lg border bg-background font-mono text-sm",
              inWindow
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground",
            )}
          >
            <span>{value}</span>
            <span className="text-[0.625rem] text-muted-foreground">
              {index}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function SlidingWindowWidget(): ReactNode {
  const [model, setModel] = useState<SlidingWindowModel>(
    createSlidingWindowModel,
  );

  const controls = (
    <>
      <Button size="sm" className={PRESS} onClick={() => setModel(slideWindow)}>
        Slide
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        onClick={() => setModel(expandWindow)}
      >
        Expand
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        onClick={() => setModel(contractWindow)}
      >
        Contract
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={PRESS}
        aria-label="Reset"
        onClick={() => setModel(resetSlidingWindow())}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
    </>
  );

  return (
    <Visualiser
      title="Try it: slide the window"
      description="A sliding window keeps a running view of a sub-array. Slide moves it along; expand and contract change its width."
      controls={controls}
      display={<Cells model={model} />}
      status={slidingWindowStatus(model)}
    />
  );
}
