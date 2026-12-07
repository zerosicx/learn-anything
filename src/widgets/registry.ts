import type { WidgetLoader } from "./types";

/*
  The widget registry — one of the two sanctioned barrels in the project
  (`@/widgets/registry`). It maps a stable string key to a dynamic import of the
  widget module. Adding a new interactive piece is one line here plus one
  component file; no call site anywhere else changes.

  Keys are namespaced `<group>:<name>` (e.g. "dsa:array", "quiz:work-style") so
  the MDX author and the detail page refer to a piece by a stable, readable id.
*/
export const widgetRegistry: Record<string, WidgetLoader> = {
  "dsa:array": () => import("./dsa/dynamic-array"),
  "quiz:work-style": () => import("./quiz/quiz"),
  "dsa:two-pointers": () => import("./dsa/two-pointers"),
  "dsa:stack": () => import("./dsa/stack"),
  "dsa:binary-search": () => import("./dsa/binary-search"),
  "dsa:sliding-window": () => import("./dsa/sliding-window"),
  "dsa:linked-list": () => import("./dsa/linked-list"),
  "dsa:tree": () => import("./dsa/tree"),
  "dsa:trie": () => import("./dsa/trie"),
  "dsa:heap": () => import("./dsa/heap"),
  "dsa:backtracking": () => import("./dsa/backtracking"),
  "dsa:graph": () => import("./dsa/graph"),
  "dsa:dynamic-programming": () => import("./dsa/dynamic-programming"),
  "dsa:intervals": () => import("./dsa/intervals"),
  "dsa:bit-manipulation": () => import("./dsa/bit-manipulation"),
  "itinerary:easter-trip-2026": () => import("./itinerary/itinerary"),
  "demo:lazy-loading": () => import("./demo/lazy-loading"),
};

export type { WidgetComponent, WidgetLoader, WidgetProps } from "./types";
