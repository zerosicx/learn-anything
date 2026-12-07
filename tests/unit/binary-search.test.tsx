import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import BinarySearchWidget from "@/widgets/dsa/binary-search";

function status(): HTMLElement {
  return screen.getByText(/^(low=|Found|.* is not in)/);
}

describe("BinarySearchWidget", () => {
  it("renders the seed array and prompts to begin", () => {
    render(<BinarySearchWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(screen.getByText("91")).toBeInTheDocument();
    expect(status()).toHaveTextContent(/press Step to begin/);
  });

  it("picks a midpoint on the first step", () => {
    render(<BinarySearchWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Step" }));
    expect(status()).toHaveTextContent(/mid=5/);
  });

  it("finds the default target after stepping", () => {
    render(<BinarySearchWidget />);
    const step = screen.getByRole("button", { name: "Step" });
    fireEvent.click(step);
    fireEvent.click(step);
    fireEvent.click(step);
    fireEvent.click(step);
    expect(status()).toHaveTextContent(/Found 42 at index 7/);
  });
});
