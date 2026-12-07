import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import DynamicArrayWidget from "@/widgets/dsa/dynamic-array";

function statusLine(): HTMLElement {
  return screen.getByText(/^Length/);
}

describe("DynamicArrayWidget", () => {
  it("renders the seed array inside the visualiser scaffold", () => {
    render(<DynamicArrayWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(screen.getByText("23")).toBeInTheDocument();
    expect(statusLine()).toHaveTextContent(/Length 5 · capacity 8/);
  });

  it("pushes a value when the Push control is used", () => {
    render(<DynamicArrayWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Push" }));
    expect(statusLine()).toHaveTextContent(/Length 6/);
  });

  it("pops the last value when the Pop control is used", () => {
    render(<DynamicArrayWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Pop" }));
    expect(statusLine()).toHaveTextContent(/Length 4/);
  });

  it("restores the seed when the Reset control is used", () => {
    render(<DynamicArrayWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Pop" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(statusLine()).toHaveTextContent(/Length 5 · capacity 8/);
  });
});
