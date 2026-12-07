"use client";

import type { ReactNode } from "react";

interface VisualiserProps {
  /** Short, imperative caption, e.g. "Try it: push and pop". */
  title: string;
  /** One-line explanation of what to do. */
  description?: ReactNode;
  /** The control bar (inputs + buttons). */
  controls: ReactNode;
  /** The visual display (cells, pointers, canvas). */
  display: ReactNode;
  /** A live status line, e.g. "Length 5 · capacity 8". */
  status?: ReactNode;
}

/**
 * The shared control-bar + display + status-line scaffold every DSA visualiser
 * builds on, so the interactive pieces stay visually and behaviourally
 * consistent. Indigo appears only on the "Interactive" label; the frame is a
 * hairline-bordered panel. The per-topic step logic is the widget's own code.
 */
export function Visualiser({
  title,
  description,
  controls,
  display,
  status,
}: VisualiserProps): ReactNode {
  return (
    <figure className="not-prose my-6 overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3">
        <figcaption className="text-sm font-medium">{title}</figcaption>
        <span className="text-xs font-medium tracking-tight text-primary">
          Interactive
        </span>
      </div>

      {description ? (
        <p className="px-4 pt-3 text-sm text-muted-foreground">{description}</p>
      ) : null}

      <div
        role="group"
        aria-label="Controls"
        className="flex flex-wrap items-center gap-2 px-4 py-3"
      >
        {controls}
      </div>

      <div className="px-4 pb-3">{display}</div>

      {status ? (
        <p
          aria-live="polite"
          className="border-t border-border/60 px-4 py-2 font-mono text-xs text-muted-foreground"
        >
          {status}
        </p>
      ) : null}
    </figure>
  );
}
