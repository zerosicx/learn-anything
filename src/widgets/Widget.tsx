"use client";

import { Suspense, lazy, useMemo, type ReactNode } from "react";

import { widgetRegistry } from "./registry";
import type { WidgetLoader } from "./types";
import { WidgetErrorBoundary } from "./widget-error-boundary";

interface WidgetProps {
  /** Registry key, e.g. "dsa:array". */
  widgetKey: string;
  /** Optional payload handed to data-driven widgets (quiz, itinerary). */
  data?: unknown;
  /** Replaces the default loading placeholder. */
  fallback?: ReactNode;
}

function resolveLoader(widgetKey: string): WidgetLoader {
  const loader = widgetRegistry[widgetKey];
  if (loader) return loader;
  return () =>
    Promise.reject(new Error(`No widget registered for key "${widgetKey}".`));
}

function WidgetPending(): ReactNode {
  return (
    <div
      role="status"
      aria-live="polite"
      className="h-24 animate-pulse rounded-xl border border-border bg-muted"
    >
      <span className="sr-only">Loading interactive piece…</span>
    </div>
  );
}

/**
 * Resolves a registry key to its widget, code-split via `React.lazy`, wrapped in
 * Suspense (loading) and an error boundary (unknown key / load failure). Used
 * both inside MDX (`<Widget widgetKey="dsa:array" />`) and by data-driven detail
 * pages, which pass their validated `data` in.
 */
export function Widget({ widgetKey, data, fallback }: WidgetProps): ReactNode {
  const Resolved = useMemo(() => lazy(resolveLoader(widgetKey)), [widgetKey]);

  return (
    <WidgetErrorBoundary widgetKey={widgetKey}>
      <Suspense fallback={fallback ?? <WidgetPending />}>
        <Resolved data={data} />
      </Suspense>
    </WidgetErrorBoundary>
  );
}
