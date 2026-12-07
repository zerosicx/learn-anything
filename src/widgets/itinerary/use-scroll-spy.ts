"use client";

import { useState } from "react";

import { useSanctionedEffect } from "@/lib/effects/use-sanctioned-effect";

import { nextActiveStop } from "./itinerary-model";

/** A band across the upper middle of the viewport counts as "being read". */
const READING_BAND = "-20% 0px -55% 0px";

/**
 * Tracks which of the given element ids is currently being read. Observing the
 * viewport is an external-system subscription, hence the sanctioned effect.
 */
export function useScrollSpy(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join(" ");

  useSanctionedEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visibility = entries.map((entry) => ({
          id: entry.target.id,
          isIntersecting: entry.isIntersecting,
        }));
        setActive((current) => nextActiveStop(current, visibility));
      },
      { rootMargin: READING_BAND, threshold: 0 },
    );
    for (const id of key.split(" ")) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => {
      observer.disconnect();
    };
  }, [key]);

  return active;
}
