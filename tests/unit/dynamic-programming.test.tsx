import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import DynamicProgrammingWidget from "@/widgets/dsa/dynamic-programming";

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("DynamicProgrammingWidget", () => {
  it("prompts before a run", () => {
    render(<DynamicProgrammingWidget />);
    expect(screen.getByText(/Press Run Memoised/)).toBeInTheDocument();
  });

  it("walks one step at a time", () => {
    render(<DynamicProgrammingWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Run Memoised" }));
    fireEvent.click(screen.getByRole("button", { name: "Step" }));
    expect(screen.getByText(/Computing fib\(5\)/)).toBeInTheDocument();
  });

  it("jumps to the final result under reduced motion", () => {
    render(<DynamicProgrammingWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Run Memoised" }));
    fireEvent.click(screen.getByRole("button", { name: "Auto" }));
    expect(
      screen.getByText(/fib\(5\) = 5 with memoisation/),
    ).toBeInTheDocument();
  });

  it("resets back to the prompt", () => {
    render(<DynamicProgrammingWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Run Memoised" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText(/Press Run Memoised/)).toBeInTheDocument();
  });
});
