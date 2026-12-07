import { describe, expect, it } from "vitest";

import type { ContentRepository } from "@/content";
import { listPublished } from "@/lib/published-content";

import { summary } from "./search-fixtures";

function repositoryOf(items: ReturnType<typeof summary>[]): ContentRepository {
  return {
    list: () => Promise.resolve(items),
    getBySlug: () => Promise.resolve(null),
    allSlugs: () => Promise.resolve([]),
    getSeriesChapter: () => Promise.resolve(null),
  };
}

describe("listPublished", () => {
  it("drops drafts and sorts newest first by updated or published date", async () => {
    const items = await listPublished(
      repositoryOf([
        summary({ slug: "old", publishedAt: "2026-01-01" }),
        summary({ slug: "draft", publishedAt: "2026-05-01", draft: true }),
        summary({
          slug: "refreshed",
          publishedAt: "2025-06-01",
          updatedAt: "2026-04-01",
        }),
        summary({ slug: "new", publishedAt: "2026-03-01" }),
      ]),
    );
    expect(items.map((item) => item.slug)).toEqual(["refreshed", "new", "old"]);
  });

  it("reads the real content tree by default", async () => {
    const items = await listPublished();
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => !item.draft)).toBe(true);
  });
});
