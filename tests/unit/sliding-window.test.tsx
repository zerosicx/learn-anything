import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import SlidingWindowWidget from "@/widgets/dsa/sliding-window";

function status(): HTMLElement {
  return screen.getByText(/^Window/);
}

describe("SlidingWindowWidget", () => {
  it("renders the seed window inside the visualiser scaffold", () => {
    render(<SlidingWindowWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(status()).toHaveTextContent(/Window \[0\.\.2\] · size 3 · sum 10/);
  });

  it("slides the window along the array", () => {
    render(<SlidingWindowWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Slide" }));
    expect(status()).toHaveTextContent(/Window \[1\.\.3\]/);
  });

  it("expands and contracts the window width", () => {
    render(<SlidingWindowWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Expand" }));
    expect(status()).toHaveTextContent(/Window \[0\.\.3\] · size 4/);
    fireEvent.click(screen.getByRole("button", { name: "Contract" }));
    expect(status()).toHaveTextContent(/Window \[1\.\.3\] · size 3/);
  });
});
