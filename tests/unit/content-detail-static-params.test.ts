import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { LocalContentRepository } from "@/content/local-repository";
import {
  chapterParams,
  contentParams,
} from "@/lib/content-detail/static-params";

const tmpRoots: string[] = [];

function writeTree(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "detail-"));
  tmpRoots.push(root);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }
  return root;
}

afterAll(() => {
  for (const root of tmpRoots) fs.rmSync(root, { recursive: true });
});

function article(slug: string, draft: boolean): string {
  return [
    "---",
    "kind: article",
    `slug: ${slug}`,
    `title: "${slug}"`,
    'description: "About it."',
    "category: food-and-nutrition",
    "format: resource",
    'publishedAt: "2026-01-15"',
    `draft: ${String(draft)}`,
    "---",
    "Body.",
  ].join("\n");
}

const seriesJson = JSON.stringify({
  kind: "series",
  slug: "dsa",
  title: "DSA",
  description: "Chapters.",
  category: "software-engineering",
  format: "tutorial",
  publishedAt: "2026-01-01",
  sections: [
    { label: "One", chapters: [{ slug: "01-arrays", title: "Arrays" }] },
    { label: "Two", chapters: [{ slug: "02-stacks", title: "Stacks" }] },
  ],
});

const repository = new LocalContentRepository(
  writeTree({
    "articles/published.mdx": article("published", false),
    "articles/hidden.mdx": article("hidden", true),
    "series/dsa/_series.json": seriesJson,
    "series/dsa/01-arrays.mdx": "Arrays.",
    "series/dsa/02-stacks.mdx": "Stacks.",
  }),
);

describe("contentParams", () => {
  it("enumerates every published item and skips drafts", async () => {
    const params = await contentParams(repository);
    expect(params).toHaveLength(2);
    expect(params).toEqual(
      expect.arrayContaining([
        { category: "food-and-nutrition", slug: "published" },
        { category: "software-engineering", slug: "dsa" },
      ]),
    );
  });
});

describe("chapterParams", () => {
  it("enumerates every chapter of every series, in manifest order", async () => {
    expect(await chapterParams(repository)).toEqual([
      { category: "software-engineering", slug: "dsa", chapter: "01-arrays" },
      { category: "software-engineering", slug: "dsa", chapter: "02-stacks" },
    ]);
  });
});
