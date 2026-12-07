import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { render } from "@testing-library/react";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";

import { renderMdx } from "@/lib/mdx/render-mdx";

const CONTENT_ROOT = path.resolve(__dirname, "../../content");

function mdxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return mdxFiles(full);
    return entry.name.endsWith(".mdx") ? [full] : [];
  });
}

const files = mdxFiles(CONTENT_ROOT).map((file) =>
  path.relative(CONTENT_ROOT, file),
);

describe("content MDX", () => {
  /*
    An SVG label whose text sits on its own line inside <text> is parsed by MDX
    as a markdown paragraph, nesting a <p> inside the SVG. That is invalid
    markup and breaks hydration, so labels must be JSX expressions.
  */
  it.each(files)("%s keeps markdown out of its SVG diagrams", async (file) => {
    const { content } = matter(
      readFileSync(path.join(CONTENT_ROOT, file), "utf8"),
    );
    const { container, unmount } = render(await renderMdx(content));
    expect(container.querySelectorAll("svg p")).toHaveLength(0);
    unmount();
  });
});
