import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Widget } from "@/widgets/Widget";

describe("Widget resolver", () => {
  it("lazy-loads and renders a registered widget", async () => {
    render(<Widget widgetKey="dsa:array" />);
    expect(await screen.findByText("Interactive")).toBeInTheDocument();
  });

  it("falls back through the error boundary for an unknown key", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    render(<Widget widgetKey="dsa:does-not-exist" />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/could not be loaded/i);
    expect(spy).toHaveBeenCalled();

    spy.mockRestore();
  });
});
