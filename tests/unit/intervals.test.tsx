import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import IntervalsWidget from "@/widgets/dsa/intervals";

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

describe("IntervalsWidget", () => {
  it("starts with a sorted set ready to merge", () => {
    render(<IntervalsWidget />);
    expect(
      screen.getByText(/Sorted \d+ intervals by start/),
    ).toBeInTheDocument();
  });

  it("completes the merge when Auto Merge runs", () => {
    render(<IntervalsWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Auto Merge" }));
    expect(
      screen.getByText(/Done: \d+ intervals merged into \d+/),
    ).toBeInTheDocument();
  });

  it("advances one interval per Merge Step", () => {
    render(<IntervalsWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Merge Step" }));
    expect(screen.getByText(/Start with \[/)).toBeInTheDocument();
  });

  it("generates a fresh set with New Intervals", () => {
    render(<IntervalsWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Auto Merge" }));
    fireEvent.click(screen.getByRole("button", { name: "New Intervals" }));
    expect(
      screen.getByText(/Sorted \d+ intervals by start/),
    ).toBeInTheDocument();
  });
});
