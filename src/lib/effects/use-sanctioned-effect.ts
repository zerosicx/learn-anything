"use client";

import { useEffect, type DependencyList, type EffectCallback } from "react";

/*
  The ONLY sanctioned use of React effects in this codebase.

  `useEffect` / `useLayoutEffect` are banned everywhere else (ESLint
  `no-restricted-syntax` + `no-restricted-imports`); the ban is lifted only for
  this file via a `files:` override in eslint.config.mjs. Reach for an effect
  only for a genuine external-system synchronisation (subscriptions, imperative
  DOM/browser APIs) that cannot be expressed as render-derived state or an event
  handler. Prefer deriving state during render first.
*/
export function useSanctionedEffect(
  effect: EffectCallback,
  deps?: DependencyList,
): void {
  useEffect(effect, deps);
}
