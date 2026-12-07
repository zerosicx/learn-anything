import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import TreeWidget from "@/widgets/dsa/tree";

/** Force the reduced-motion path so traversals complete instantly, no timers. */
function stubReducedMotion(reduce: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }));
}

describe("TreeWidget", () => {
  beforeEach(() => {
    stubReducedMotion(true);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("prompts for a traversal before any is chosen", () => {
    render(<TreeWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(screen.getByText(/Pick a traversal/)).toBeInTheDocument();
  });

  it("shows the full inorder sequence instantly under reduced motion", () => {
    render(<TreeWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Inorder" }));
    expect(
      screen.getByText(/Inorder: 1, 3, 5, 7, 10, 12, 15, 20/),
    ).toBeInTheDocument();
  });

  it("shows the level-order sequence", () => {
    render(<TreeWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Level-order" }));
    expect(
      screen.getByText(/Level-order: 10, 5, 15, 3, 7, 12, 20, 1/),
    ).toBeInTheDocument();
  });

  it("clears back to the prompt on reset", () => {
    render(<TreeWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Inorder" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText(/Pick a traversal/)).toBeInTheDocument();
  });
});
