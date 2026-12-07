"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

import { logger } from "@/lib/logger";

interface WidgetErrorBoundaryProps {
  widgetKey: string;
  children: ReactNode;
}

interface WidgetErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches render/load failures from the lazily-resolved widget below it —
 * including an unknown registry key, whose loader rejects — and shows a calm
 * inline fallback instead of taking the whole page down. Errors are reported
 * through the sanctioned logger.
 */
export class WidgetErrorBoundary extends Component<
  WidgetErrorBoundaryProps,
  WidgetErrorBoundaryState
> {
  state: WidgetErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WidgetErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error(
      `Widget "${this.props.widgetKey}" failed to render.`,
      error,
      info,
    );
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-muted-foreground"
        >
          This interactive piece could not be loaded.
        </div>
      );
    }
    return this.props.children;
  }
}
