import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import BitManipulationWidget from "@/widgets/dsa/bit-manipulation";

describe("BitManipulationWidget", () => {
  it("shows the default XOR of the seed values", () => {
    render(<BitManipulationWidget />);
    expect(screen.getByText("42 XOR 27 = 49")).toBeInTheDocument();
  });

  it("recomputes when the operator changes", () => {
    render(<BitManipulationWidget />);
    fireEvent.change(screen.getByLabelText("Bitwise operator"), {
      target: { value: "and" },
    });
    expect(screen.getByText("42 AND 27 = 10")).toBeInTheDocument();
  });

  it("hides operand B for unary operators", () => {
    render(<BitManipulationWidget />);
    fireEvent.change(screen.getByLabelText("Bitwise operator"), {
      target: { value: "not" },
    });
    expect(screen.getByText(/NOT 42 = 213/)).toBeInTheDocument();
  });

  it("reacts to a new operand value", () => {
    render(<BitManipulationWidget />);
    fireEvent.change(screen.getByLabelText("Value A"), {
      target: { value: "8" },
    });
    expect(screen.getByText(/^8 XOR 27 =/)).toBeInTheDocument();
  });
});
