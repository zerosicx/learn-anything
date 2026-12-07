"use client";

import { RotateCcw } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  LOAD_DURATION_MS,
  MODULES,
  finishLoad,
  idleLoad,
  startLoad,
  type LoadSimulation,
  type LoadStrategy,
  type ModuleState,
} from "./lazy-loading-model";

const STATE_CLASS: Record<ModuleState, string> = {
  pending: "text-muted-foreground",
  loading: "text-amber-700 dark:text-amber-400",
  loaded: "text-emerald-700 dark:text-emerald-400",
  deferred: "text-muted-foreground",
};

function ModuleTable({ states }: { states: ModuleState[] }): ReactNode {
  return (
    <table className="w-full text-sm">
      <thead className="sr-only">
        <tr>
          <th>Module</th>
          <th>Size</th>
          <th>State</th>
        </tr>
      </thead>
      <tbody>
        {MODULES.map((module, index) => {
          const state = states[index] ?? "pending";
          return (
            <tr
              key={module.name}
              className={cn(state === "deferred" && "opacity-50")}
            >
              <td
                className={cn(
                  "py-1 font-mono",
                  state === "loaded" && "font-semibold",
                )}
              >
                {module.name}
              </td>
              <td className="py-1 text-muted-foreground">{`${String(module.sizeKb)} KB`}</td>
              <td className={cn("py-1 font-medium", STATE_CLASS[state])}>
                {state}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default function LazyLoadingWidget(): ReactNode {
  const [simulation, setSimulation] = useState<LoadSimulation>(idleLoad);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function cancel(): void {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }

  function simulate(strategy: LoadStrategy): void {
    cancel();
    setSimulation(startLoad(strategy));
    timer.current = setTimeout(() => {
      setSimulation(finishLoad(strategy));
      timer.current = null;
    }, LOAD_DURATION_MS[strategy]);
  }

  function reset(): void {
    cancel();
    setSimulation(idleLoad());
  }

  return (
    <Visualiser
      title="Try it: eager versus lazy loading"
      description="Simulate a page load both ways and watch which modules download, and when."
      controls={
        <>
          <Button
            size="sm"
            onClick={() => {
              simulate("eager");
            }}
          >
            Simulate eager load
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              simulate("lazy");
            }}
          >
            Simulate lazy load
          </Button>
          <Button size="sm" variant="outline" onClick={reset}>
            <RotateCcw className="size-4" aria-hidden />
            Reset
          </Button>
        </>
      }
      display={<ModuleTable states={simulation.states} />}
      status={simulation.status || "Pick a strategy to start."}
    />
  );
}
