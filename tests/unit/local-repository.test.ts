import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import {
  LocalContentRepository,
  validateContentTree,
} from "@/content/local-repository";

const tmpRoots: string[] = [];
const EM_DASH = String.fromCharCode(0x2014);
const MDASH_ENTITY = ["&", "mdash", ";"].join("");

function writeTree(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "content-"));
  tmpRoots.push(root);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }
  return root;
}

function articleFile(slug: string, category: string, tags: string[]): string {
  const tagLines = tags.map((t) => `  - ${t}`).join("\n");
  return [
    "---",
    "kind: article",
    `slug: ${slug}`,
    `title: "Article ${slug}"`,
    `description: "About ${slug}."`,
    `category: ${category}`,
    "format: tutorial",
    "tags:",
    tagLines,
    'publishedAt: "2026-01-15"',
    "---",
    `# ${slug}`,
    "",
    `Body of ${slug}.`,
    "",
  ].join("\n");
}

const quizJson = JSON.stringify({
  kind: "quiz",
  slug: "work-style",
  title: "Work-style quiz",
  description: "Find your archetype.",
  category: "software-engineering",
  format: "interactive",
  tags: ["Self-Assessment"],
  publishedAt: "2026-02-01",
  questions: [{ prompt: "Pick", options: { A: "a", B: "b", C: "c", D: "d" } }],
  results: {
    organizer: {
      title: "Organizer",
      icon: "list",
      description: "You plan.",
      strengths: ["structure"],
      growth: ["flex"],
      tips: ["relax"],
    },
  },
});

const seriesJson = JSON.stringify({
  kind: "series",
  slug: "dsa",
  title: "DSA",
  description: "Data structures & algorithms.",
  category: "software-engineering",
  format: "tutorial",
  tags: ["DSA"],
  publishedAt: "2026-03-01",
  sections: [
    { label: "Foundations", chapters: [{ slug: "intro", title: "Intro" }] },
  ],
});

function validTree(): string {
  return writeTree({
    "articles/lazy-loading.mdx": articleFile(
      "lazy-loading",
      "software-engineering",
      ["JavaScript"],
    ),
    "articles/heal-my-gut.mdx": articleFile(
      "heal-my-gut",
      "food-and-nutrition",
      ["Detox"],
    ),
    "quizzes/work-style.json": quizJson,
    "series/dsa/_series.json": seriesJson,
    "series/dsa/intro.mdx": "# Intro\n\nChapter body.\n",
  });
}

afterAll(() => {
  for (const root of tmpRoots)
    fs.rmSync(root, { recursive: true, force: true });
});

describe("LocalContentRepository.list", () => {
  it("returns a summary per content item", async () => {
    const repo = new LocalContentRepository(validTree());
    const all = await repo.list();
    expect(all.map((s) => s.slug).sort()).toEqual([
      "dsa",
      "heal-my-gut",
      "lazy-loading",
      "work-style",
    ]);
  });

  it("filters by category", async () => {
    const repo = new LocalContentRepository(validTree());
    const food = await repo.list({ category: "food-and-nutrition" });
    expect(food.map((s) => s.slug)).toEqual(["heal-my-gut"]);
  });

  it("filters by tag", async () => {
    const repo = new LocalContentRepository(validTree());
    const js = await repo.list({ tag: "JavaScript" });
    expect(js.map((s) => s.slug)).toEqual(["lazy-loading"]);
  });
});

describe("LocalContentRepository.getBySlug", () => {
  it("returns the validated item and the MDX body for an article", async () => {
    const repo = new LocalContentRepository(validTree());
    const detail = await repo.getBySlug("software-engineering", "lazy-loading");
    expect(detail?.meta.kind).toBe("article");
    expect(detail?.body).toContain("Body of lazy-loading.");
  });

  it("returns structured data with a null body for a quiz", async () => {
    const repo = new LocalContentRepository(validTree());
    const detail = await repo.getBySlug("software-engineering", "work-style");
    expect(detail?.meta.kind).toBe("quiz");
    expect(detail?.body).toBeNull();
  });

  it("returns null when the slug does not exist", async () => {
    const repo = new LocalContentRepository(validTree());
    expect(await repo.getBySlug("software-engineering", "nope")).toBeNull();
  });

  it("returns null when the category does not match the slug", async () => {
    const repo = new LocalContentRepository(validTree());
    expect(await repo.getBySlug("travel-and-plans", "lazy-loading")).toBeNull();
  });
});

describe("LocalContentRepository.allSlugs / getSeriesChapter", () => {
  it("enumerates every top-level route for generateStaticParams", async () => {
    const repo = new LocalContentRepository(validTree());
    const slugs = await repo.allSlugs();
    expect(slugs).toContainEqual({
      category: "software-engineering",
      slug: "dsa",
    });
    expect(slugs).toHaveLength(4);
  });

  it("resolves a series chapter body and title from the manifest", async () => {
    const repo = new LocalContentRepository(validTree());
    const chapter = await repo.getSeriesChapter("dsa", "intro");
    expect(chapter?.title).toBe("Intro");
    expect(chapter?.body).toContain("Chapter body.");
  });

  it("reads the chapter description from frontmatter", async () => {
    const root = validTree();
    fs.writeFileSync(
      path.join(root, "series/dsa/intro.mdx"),
      '---\ndescription: "Why arrays come first."\n---\n# Intro\n\nChapter body.\n',
    );
    const chapter = await new LocalContentRepository(root).getSeriesChapter(
      "dsa",
      "intro",
    );
    expect(chapter?.description).toBe("Why arrays come first.");
    expect(chapter?.body).not.toContain("description:");
  });

  it("leaves the description undefined when a chapter has none", async () => {
    const repo = new LocalContentRepository(validTree());
    const chapter = await repo.getSeriesChapter("dsa", "intro");
    expect(chapter?.description).toBeUndefined();
  });

  it("returns null for a chapter missing from the manifest", async () => {
    const repo = new LocalContentRepository(validTree());
    expect(await repo.getSeriesChapter("dsa", "ghost")).toBeNull();
  });
});

describe("content validation", () => {
  it("throws from list() when a content file is malformed", async () => {
    const root = writeTree({
      "articles/broken.mdx": articleFile("broken", "not-a-category", []),
    });
    const repo = new LocalContentRepository(root);
    await expect(repo.list()).rejects.toThrow(/broken\.mdx/);
  });

  it("reports every issue without throwing via validateContentTree", async () => {
    const root = writeTree({
      "articles/ok.mdx": articleFile("ok", "software-engineering", ["X"]),
      "quizzes/bad.json": '{ "kind": "quiz", "slug": "bad" }',
    });
    const issues = await validateContentTree(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.file).toContain("bad.json");
  });

  it("returns no issues for a valid tree", async () => {
    expect(await validateContentTree(validTree())).toEqual([]);
  });

  it("flags an em dash in prose", async () => {
    const root = writeTree({
      "notes.md": `First principles ${EM_DASH} explained.\n`,
    });
    const issues = await validateContentTree(root);
    expect(issues.some((issue) => issue.message.includes("em dash"))).toBe(
      true,
    );
  });

  it("flags a mdash entity in prose", async () => {
    const root = writeTree({
      "notes.md": `First principles ${MDASH_ENTITY} explained.\n`,
    });
    const issues = await validateContentTree(root);
    expect(issues.some((issue) => issue.file === "notes.md")).toBe(true);
  });
});
