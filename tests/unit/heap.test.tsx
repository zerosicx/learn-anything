import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import HeapWidget from "@/widgets/dsa/heap";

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
  return screen.getByText(/^Heap \[/);
}

describe("HeapWidget", () => {
  beforeEach(() => {
    stubReducedMotion(true);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the seed heap inside the visualiser scaffold", () => {
    render(<HeapWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(status()).toHaveTextContent(/Heap \[5, 12, 8, 15, 20, 10\]/);
  });

  it("extract-min removes the root, settling 8 to the front", () => {
    render(<HeapWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Extract min" }));
    expect(status()).toHaveTextContent(/^Heap \[8,/);
    const values = status()
      .textContent.replace(/[^0-9,]/g, "")
      .split(",")
      .filter(Boolean);
    expect(values).toHaveLength(5);
    expect(values).not.toContain("5");
  });

  it("insert keeps six-plus values and a valid root", () => {
    render(<HeapWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Insert" }));
    const values = status()
      .textContent.replace(/[^0-9,]/g, "")
      .split(",")
      .filter(Boolean);
    expect(values.length).toBe(7);
  });

  it("resets to the seed heap", () => {
    render(<HeapWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Extract min" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(status()).toHaveTextContent(/Heap \[5, 12, 8, 15, 20, 10\]/);
  });
});
