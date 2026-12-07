import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Callout } from "@/components/content/callout";

describe("Callout", () => {
  it("renders a titled note by default", () => {
    render(<Callout title="Key insight">Access is O(1).</Callout>);
    const note = screen.getByRole("note");
    expect(note).toHaveTextContent("Key insight");
    expect(note).toHaveAttribute("data-tone", "note");
  });

  it("marks a warning so readers can tell it apart from a tip", () => {
    render(
      <Callout title="Watch out" tone="warning">
        Shift is O(n).
      </Callout>,
    );
    expect(screen.getByRole("note")).toHaveAttribute("data-tone", "warning");
  });
});
