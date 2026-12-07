import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import StackWidget from "@/widgets/dsa/stack";

function status(): HTMLElement {
  return screen.getByText(/^Size:/);
}

describe("StackWidget", () => {
  it("renders the seed stack inside the visualiser scaffold", () => {
    render(<StackWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
    expect(status()).toHaveTextContent(/Size: 3 · top 8/);
  });

  it("pushes a value onto the top", () => {
    render(<StackWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Push" }));
    expect(status()).toHaveTextContent(/Size: 4 · top 5/);
  });

  it("pops the top value", () => {
    render(<StackWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Pop" }));
    expect(status()).toHaveTextContent(/Size: 2 · top 17/);
  });

  it("restores the seed on reset", () => {
    render(<StackWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Pop" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(status()).toHaveTextContent(/Size: 3 · top 8/);
  });
});
