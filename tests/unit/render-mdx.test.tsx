import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderMdx } from "@/lib/mdx/render-mdx";

const source = `
## What is an array?

An array is a row of boxes with \`O(1)\` reads. See [MDN](https://developer.mozilla.org).

\`\`\`ts
const xs: number[] = [1, 2, 3];
\`\`\`

| Op | Cost |
| --- | --- |
| read | O(1) |

<Callout title="Watch out">Arrays have a fixed length.</Callout>

<Figure caption="Boxes in a row">A figure body</Figure>

<Widget widgetKey="dsa:array" />
`;

describe("renderMdx", () => {
  it("renders headings with anchor ids for the table of contents", async () => {
    render(await renderMdx(source));
    expect(
      screen.getByRole("heading", { level: 2, name: "What is an array?" }),
    ).toHaveAttribute("id", "what-is-an-array");
  });

  it("highlights fenced code at build time with Shiki", async () => {
    const { container } = render(await renderMdx(source));
    const code = container.querySelector("pre code[data-language='ts']");
    expect(code).not.toBeNull();
    expect(code?.querySelector("span[style]")).not.toBeNull();
  });

  it("renders inline code, links and GFM tables", async () => {
    const { container } = render(await renderMdx(source));
    expect(screen.getByText("O(1)", { selector: "p code" })).toBeVisible();
    expect(screen.getByRole("link", { name: "MDN" })).toHaveAttribute(
      "href",
      "https://developer.mozilla.org",
    );
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(container.querySelector("th")).toHaveTextContent("Op");
  });

  it("provides the Callout and Figure components to authors", async () => {
    render(await renderMdx(source));
    const callout = screen.getByRole("note");
    expect(callout).toHaveTextContent("Watch out");
    expect(callout).toHaveTextContent("Arrays have a fixed length.");
    expect(screen.getByText("Boxes in a row").tagName).toBe("FIGCAPTION");
  });

  it("embeds registered widgets by key", async () => {
    render(await renderMdx(source));
    expect(await screen.findByText("Try it: push and pop")).toBeVisible();
  });
});
