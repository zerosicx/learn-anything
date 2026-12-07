import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BacktrackingWidget from "@/widgets/dsa/backtracking";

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

function status(): HTMLElement {
  return screen.getByText(/^(Press Generate|Collected|Choose|Un-choose)/);
}

describe("BacktrackingWidget", () => {
  beforeEach(() => {
    stubReducedMotion(true);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("prompts to generate before starting", () => {
    render(<BacktrackingWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(status()).toHaveTextContent(/Press Generate/);
  });

  it("advances one step at a time after generating", () => {
    render(<BacktrackingWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Generate" }));
    fireEvent.click(screen.getByRole("button", { name: "Step" }));
    expect(status()).toHaveTextContent(/Collected subset \[\]/);
  });

  it("auto under reduced motion jumps to all subsets collected", () => {
    render(<BacktrackingWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Generate" }));
    fireEvent.click(screen.getByRole("button", { name: "Auto" }));
    expect(screen.getByText("[1, 2, 3]")).toBeInTheDocument();
    expect(screen.getByText("[2, 3]")).toBeInTheDocument();
  });

  it("clears on reset", () => {
    render(<BacktrackingWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Generate" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(status()).toHaveTextContent(/Press Generate/);
  });
});
