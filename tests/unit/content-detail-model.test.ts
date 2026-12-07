import { describe, expect, it } from "vitest";

import type { ContentSummary, SeriesContent } from "@/content";
import { readingMinutes } from "@/lib/content-detail/reading-time";
import { relatedContent } from "@/lib/content-detail/related";
import { chapterPosition } from "@/lib/content-detail/series-navigation";
import { extractHeadings } from "@/lib/mdx/headings";

function summary(overrides: Partial<ContentSummary>): ContentSummary {
  return {
    kind: "article",
    slug: "item",
    title: "Item",
    description: "An item.",
    category: "software-engineering",
    format: "tutorial",
    tags: [],
    publishedAt: "2026-01-01",
    draft: false,
    ...overrides,
  };
}

const series: SeriesContent = {
  kind: "series",
  slug: "dsa",
  title: "DSA in TypeScript",
  description: "Data structures.",
  category: "software-engineering",
  format: "tutorial",
  tags: [],
  publishedAt: "2026-01-01",
  draft: false,
  sections: [
    {
      label: "Foundations",
      chapters: [
        { slug: "01-arrays", title: "Arrays" },
        { slug: "02-pointers", title: "Two Pointers" },
      ],
    },
    { label: "Trees", chapters: [{ slug: "03-trees", title: "Trees" }] },
  ],
};

describe("extractHeadings", () => {
  it("collects h2 headings with rehype-slug compatible ids", () => {
    const source = "Intro\n\n## What is an array?\n\nText\n\n## Hash maps\n";
    expect(extractHeadings(source)).toEqual([
      { id: "what-is-an-array", text: "What is an array?" },
      { id: "hash-maps", text: "Hash maps" },
    ]);
  });

  it("ignores h1/h3 and anything inside fenced code", () => {
    const source = "# Title\n\n### Small\n\n```md\n## Not a heading\n```\n";
    expect(extractHeadings(source)).toEqual([]);
  });

  it("de-duplicates repeated heading ids like rehype-slug", () => {
    const source = "## Notes\n\n## Notes\n";
    expect(extractHeadings(source).map((h) => h.id)).toEqual([
      "notes",
      "notes-1",
    ]);
  });
});

describe("chapterPosition", () => {
  it("numbers chapters across sections and links neighbours", () => {
    expect(chapterPosition(series, "02-pointers")).toEqual({
      index: 2,
      total: 3,
      previous: { slug: "01-arrays", title: "Arrays" },
      next: { slug: "03-trees", title: "Trees" },
    });
  });

  it("has no previous on the first chapter and no next on the last", () => {
    expect(chapterPosition(series, "01-arrays")?.previous).toBeNull();
    expect(chapterPosition(series, "03-trees")?.next).toBeNull();
  });

  it("returns null for a chapter not in the manifest", () => {
    expect(chapterPosition(series, "99-missing")).toBeNull();
  });
});

describe("relatedContent", () => {
  const current = summary({ slug: "current", tags: ["dsa", "typescript"] });

  it("keeps same-category items, ranks shared tags first, and drops self", () => {
    const all = [
      current,
      summary({ slug: "no-overlap" }),
      summary({ slug: "one-tag", tags: ["dsa"] }),
      summary({ slug: "two-tags", tags: ["dsa", "typescript"] }),
      summary({ slug: "other-category", category: "food-and-nutrition" }),
    ];
    expect(relatedContent(all, current).map((item) => item.slug)).toEqual([
      "two-tags",
      "one-tag",
      "no-overlap",
    ]);
  });

  it("excludes drafts and respects the limit", () => {
    const all = [
      summary({ slug: "draft", draft: true }),
      summary({ slug: "a" }),
      summary({ slug: "b" }),
    ];
    expect(relatedContent(all, current, 1).map((item) => item.slug)).toEqual([
      "a",
    ]);
  });
});

describe("readingMinutes", () => {
  it("rounds up at roughly 200 words a minute, minimum one", () => {
    expect(readingMinutes("")).toBe(1);
    expect(readingMinutes("word ".repeat(201))).toBe(2);
  });
});
