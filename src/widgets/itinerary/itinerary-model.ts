interface StopVisibility {
  id: string;
  isIntersecting: boolean;
}

export function stopId(index: number): string {
  return `stop-${String(index + 1)}`;
}

export function directionsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Scroll-spy step: the last stop in a batch that entered the reading band
 * becomes active; when none did, the current stop stays active.
 */
export function nextActiveStop(
  current: string | null,
  entries: readonly StopVisibility[],
): string | null {
  const visible = entries.filter((entry) => entry.isIntersecting);
  return visible.at(-1)?.id ?? current;
}
