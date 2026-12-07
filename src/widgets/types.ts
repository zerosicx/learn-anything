import type { ComponentType } from "react";

/*
  The interactive-widget contract.

  Every widget is a self-contained client component ("use client") that owns its
  own state and takes a single typed prop bag. A widget never reaches into global
  state or into another widget — they are independent registry entries.

  `data` carries the optional payload that data-driven widgets (e.g. quiz
  questions, itinerary stops) are handed by the detail page. Behaviour-only
  widgets (the DSA visualisers) ignore it and seed their own sample data. A
  widget that reads `data` is responsible for validating it (it arrives typed as
  `unknown`, so parse it with the owning schema before use).
*/
export interface WidgetProps {
  data?: unknown;
}

/** A widget component — the default export of every widget module. */
export type WidgetComponent = ComponentType<WidgetProps>;

/**
 * A registry entry: a dynamic import of the widget module. Using `import()`
 * keeps every widget code-split, so a piece is only downloaded when it is
 * actually rendered.
 */
export type WidgetLoader = () => Promise<{ default: WidgetComponent }>;
