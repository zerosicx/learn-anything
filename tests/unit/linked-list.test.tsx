import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import LinkedListWidget from "@/widgets/dsa/linked-list";

function status(): HTMLElement {
  return screen.getByText(/^length/);
}

describe("LinkedListWidget", () => {
  it("renders the seed list inside the visualiser scaffold", () => {
    render(<LinkedListWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(status()).toHaveTextContent(/length 4 · \[4 → 7 → 1 → 9\]/);
  });

  it("appends a value to the tail", () => {
    render(<LinkedListWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Append" }));
    expect(status()).toHaveTextContent(/\[4 → 7 → 1 → 9 → 5\] · appended 5/);
  });

  it("prepends a value to the head", () => {
    render(<LinkedListWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Prepend" }));
    expect(status()).toHaveTextContent(/\[5 → 4 → 7 → 1 → 9\] · prepended 5/);
  });

  it("flags a delete of a value that is absent", () => {
    render(<LinkedListWidget />);
    fireEvent.change(screen.getByLabelText("Node value"), {
      target: { value: "42" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(status()).toHaveTextContent(/42 not found/);
  });
});
