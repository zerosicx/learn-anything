import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import GraphWidget from "@/widgets/dsa/graph";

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

describe("GraphWidget", () => {
  it("renders inside the visualiser scaffold", () => {
    render(<GraphWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run DFS" })).toBeInTheDocument();
  });

  it("shows the full DFS order when DFS is run", () => {
    render(<GraphWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Run DFS" }));
    expect(screen.getByText(/A → B → D → F → E → C/)).toBeInTheDocument();
  });

  it("shows the full BFS order when BFS is run", () => {
    render(<GraphWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Run BFS" }));
    expect(screen.getByText(/A → B → C → D → E → F/)).toBeInTheDocument();
  });

  it("clears the traversal on reset", () => {
    render(<GraphWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Run DFS" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText(/Run DFS or BFS/)).toBeInTheDocument();
  });
});
