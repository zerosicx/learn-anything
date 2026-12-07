import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Visualiser } from "@/widgets/visualiser/Visualiser";

describe("Visualiser scaffold", () => {
  it("renders the title, controls, display and status regions", () => {
    render(
      <Visualiser
        title="Dynamic array"
        description="A quick description."
        controls={<button type="button">Go</button>}
        display={<div>display region</div>}
        status="Length 0"
      />,
    );

    expect(screen.getByText("Dynamic array")).toBeInTheDocument();
    expect(screen.getByText("A quick description.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go" })).toBeInTheDocument();
    expect(screen.getByText("display region")).toBeInTheDocument();
    expect(screen.getByText("Length 0")).toBeInTheDocument();
  });

  it("labels itself as an interactive piece with a controls group", () => {
    render(
      <Visualiser
        title="Dynamic array"
        controls={<button type="button">Go</button>}
        display={<div>cells</div>}
      />,
    );

    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: /controls/i }),
    ).toBeInTheDocument();
  });
});
