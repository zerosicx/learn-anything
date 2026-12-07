import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LazyLoadingWidget from "@/widgets/demo/lazy-loading";

function stateOf(moduleName: string): string {
  const row = screen.getByText(moduleName).closest("tr");
  return row?.querySelector("td:last-child")?.textContent ?? "";
}

describe("LazyLoadingWidget", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("defers non-critical modules on a lazy load", () => {
    render(<LazyLoadingWidget />);
    fireEvent.click(screen.getByRole("button", { name: /lazy load/i }));
    expect(stateOf("app-shell.js")).toBe("loading");
    expect(stateOf("chart-panel.js")).toBe("deferred");
    act(() => {
      vi.runAllTimers();
    });
    expect(stateOf("app-shell.js")).toBe("loaded");
    expect(stateOf("chart-panel.js")).toBe("deferred");
  });

  it("loads everything on an eager load", () => {
    render(<LazyLoadingWidget />);
    fireEvent.click(screen.getByRole("button", { name: /eager load/i }));
    act(() => {
      vi.runAllTimers();
    });
    expect(stateOf("video-player.js")).toBe("loaded");
  });

  it("resets back to pending and cancels a running load", () => {
    render(<LazyLoadingWidget />);
    fireEvent.click(screen.getByRole("button", { name: /eager load/i }));
    fireEvent.click(screen.getByRole("button", { name: /reset/i }));
    act(() => {
      vi.runAllTimers();
    });
    expect(stateOf("app-shell.js")).toBe("pending");
  });
});
