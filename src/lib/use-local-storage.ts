"use client";

import { useCallback, useSyncExternalStore } from "react";

import { logger } from "@/lib/logger";

/*
  SSR-safe localStorage binding. `useSyncExternalStore` gives a `null` server
  snapshot (so static export and hydration agree) and subscribes to both
  same-tab writes and cross-tab `storage` events — no effect required.
*/
const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    logger.warn(`localStorage unavailable reading "${key}"`, error);
    return null;
  }
}

function writeItem(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch (error) {
    logger.warn(`localStorage unavailable writing "${key}"`, error);
  }
  listeners.forEach((notify) => {
    notify();
  });
}

export function useLocalStorageItem(
  key: string,
): readonly [string | null, (value: string | null) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => readItem(key),
    () => null,
  );
  const setValue = useCallback(
    (next: string | null) => {
      writeItem(key, next);
    },
    [key],
  );
  return [value, setValue] as const;
}
