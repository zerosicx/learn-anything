import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import TwoPointersWidget from "@/widgets/dsa/two-pointers";

function status(): HTMLElement {
  return screen.getByText(/^(sum|Found|No pair)/);
}

describe("TwoPointersWidget", () => {
  it("renders the seed array inside the visualiser scaffold", () => {
    render(<TwoPointersWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(screen.getByText("18")).toBeInTheDocument();
    expect(status()).toHaveTextContent(/sum = nums\[0\] \+ nums\[7\]/);
  });

  it("advances a comparison when Step is used", () => {
    render(<TwoPointersWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Step" }));
    expect(status()).toHaveTextContent(/nums\[0\] \+ nums\[6\]/);
  });

  it("resets to the initial comparison for a new target", () => {
    render(<TwoPointersWidget />);
    fireEvent.change(screen.getByLabelText("Target sum"), {
      target: { value: "20" },
    });
    expect(status()).toHaveTextContent(/nums\[0\] \+ nums\[7\]/);
  });
});
