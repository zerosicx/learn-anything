"use client";

import { ArrowRight, RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  MAX_VALUE,
  MIN_VALUE,
  appendNode,
  createLinkedListModel,
  deleteNode,
  linkedListStatus,
  prependNode,
  resetLinkedList,
  type LinkedListModel,
} from "./linked-list-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";

function Nodes({ model }: { model: LinkedListModel }): ReactNode {
  if (model.nodes.length === 0) {
    return (
      <p className="py-2 text-sm text-muted-foreground">
        Empty list. Add a node.
      </p>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-1 py-2">
      {model.nodes.map((value, index) => {
        const isHead = index === 0;
        const isTail = index === model.nodes.length - 1;
        return (
          <div
            key={`${String(index)}:${String(value)}`}
            className="flex items-center gap-1"
          >
            <div
              className={cn(
                "viz-cell flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-sm",
                isHead
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-foreground",
              )}
            >
              <span>{value}</span>
              <span className="border-l border-border pl-2 text-[0.625rem] text-muted-foreground">
                {isTail ? "∅" : "next"}
              </span>
            </div>
            {!isTail ? (
              <ArrowRight
                className="size-4 text-muted-foreground"
                aria-hidden
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function LinkedListWidget(): ReactNode {
  const [model, setModel] = useState<LinkedListModel>(createLinkedListModel);
  const [draft, setDraft] = useState("5");

  function value(): number {
    const parsed = Number.parseInt(draft, 10);
    return Number.isNaN(parsed) ? 0 : parsed;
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
        aria-label="Node value"
        className="h-9 w-16 rounded-lg border border-input bg-background px-2 text-center font-mono text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
      <Button
        size="sm"
        className={PRESS}
        onClick={() => setModel((current) => appendNode(current, value()))}
      >
        Append
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        onClick={() => setModel((current) => prependNode(current, value()))}
      >
        Prepend
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        onClick={() => setModel((current) => deleteNode(current, value()))}
      >
        Delete
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={PRESS}
        aria-label="Reset"
        onClick={() => setModel(resetLinkedList())}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
    </>
  );

  return (
    <Visualiser
      title="Try it: append, prepend, delete"
      description="Each node points to the next. The head is highlighted; delete removes the first node holding the value."
      controls={controls}
      display={<Nodes model={model} />}
      status={linkedListStatus(model)}
    />
  );
}
