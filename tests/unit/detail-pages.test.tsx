import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import ChapterPage from "../../app/[category]/[slug]/[chapter]/page";
import ContentPage from "../../app/[category]/[slug]/page";

function chapterParams(chapter: string) {
  return {
    params: Promise.resolve({
      category: "software-engineering",
      slug: "dsa",
      chapter,
    }),
  };
}

/** Renders a chapter and waits for the widgets its MDX embeds to settle. */
async function renderChapter(chapter: string) {
  render(await ChapterPage(chapterParams(chapter)));
  await screen.findByText("Try it: push and pop");
}

describe("content detail page", () => {
  it("renders without a main landmark of its own", async () => {
    render(
      await ContentPage({
        params: Promise.resolve({
          category: "food-and-nutrition",
          slug: "heal-my-gut",
        }),
      }),
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Heal my gut" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
  });
});

describe("chapter page", () => {
  it("shows the chapter title and its frontmatter description", async () => {
    await renderChapter("01-arrays-and-hashing");
    expect(
      screen.getByRole("heading", { level: 1, name: "Arrays & Hashing" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/contiguous memory, index-based access/i, {
        selector: "header p",
      }),
    ).toBeInTheDocument();
  });

  it("does not print the frontmatter in the body", async () => {
    await renderChapter("01-arrays-and-hashing");
    expect(screen.queryByText(/description:/)).not.toBeInTheDocument();
  });
});
