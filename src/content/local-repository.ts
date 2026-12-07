import fs from "node:fs/promises";
import path from "node:path";

import matter from "gray-matter";

import type {
  ChapterDetail,
  ContentDetail,
  ContentFilter,
  ContentRepository,
  ContentRoute,
} from "./repository";
import {
  safeParseContent,
  toSummary,
  type Content,
  type ContentSummary,
  type SeriesContent,
} from "./schema";

type ChapterRef = SeriesContent["sections"][number]["chapters"][number];

interface LoadedItem {
  content: Content;
  body: string | null;
  file: string;
}

export interface ValidationIssue {
  file: string;
  message: string;
}

interface LoadResult {
  items: LoadedItem[];
  issues: ValidationIssue[];
}

class ContentValidationError extends Error {
  constructor(issues: ValidationIssue[]) {
    super(
      `Content validation failed:\n${issues
        .map((issue) => `  - ${issue.file}: ${issue.message}`)
        .join("\n")}`,
    );
    this.name = "ContentValidationError";
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function parseJson(
  raw: string,
): { ok: true; value: unknown } | { ok: false; error: string } {
  try {
    const value: unknown = JSON.parse(raw);
    return { ok: true, value };
  } catch (error) {
    return { ok: false, error: `invalid JSON: ${errorMessage(error)}` };
  }
}

function validateInto(
  result: LoadResult,
  file: string,
  data: unknown,
  body: string | null,
): void {
  const outcome = safeParseContent(data);
  if (outcome.success) result.items.push({ content: outcome.data, body, file });
  else result.issues.push({ file, message: outcome.error });
}

async function readDir(dir: string) {
  try {
    return await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
}

async function filesWithExt(dir: string, ext: string): Promise<string[]> {
  const entries = await readDir(dir);
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(ext))
    .map((entry) => path.join(dir, entry.name))
    .sort();
}

async function subdirs(dir: string): Promise<string[]> {
  const entries = await readDir(dir);
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(dir, entry.name))
    .sort();
}

async function exists(target: string): Promise<boolean> {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

async function loadArticles(root: string): Promise<LoadResult> {
  const result: LoadResult = { items: [], issues: [] };
  for (const abs of await filesWithExt(path.join(root, "articles"), ".mdx")) {
    const parsed = matter(await fs.readFile(abs, "utf8"));
    const frontmatter: unknown = parsed.data;
    validateInto(result, path.relative(root, abs), frontmatter, parsed.content);
  }
  return result;
}

async function loadJsonFile(
  root: string,
  abs: string,
  result: LoadResult,
): Promise<void> {
  const rel = path.relative(root, abs);
  const parsed = parseJson(await fs.readFile(abs, "utf8"));
  if (parsed.ok) validateInto(result, rel, parsed.value, null);
  else result.issues.push({ file: rel, message: parsed.error });
}

async function loadJsonDir(root: string, subdir: string): Promise<LoadResult> {
  const result: LoadResult = { items: [], issues: [] };
  for (const abs of await filesWithExt(path.join(root, subdir), ".json")) {
    await loadJsonFile(root, abs, result);
  }
  return result;
}

async function loadSeries(root: string): Promise<LoadResult> {
  const result: LoadResult = { items: [], issues: [] };
  for (const dir of await subdirs(path.join(root, "series"))) {
    const abs = path.join(dir, "_series.json");
    if (await exists(abs)) await loadJsonFile(root, abs, result);
  }
  return result;
}

async function loadAll(root: string): Promise<LoadResult> {
  const parts = await Promise.all([
    loadArticles(root),
    loadJsonDir(root, "quizzes"),
    loadJsonDir(root, "itineraries"),
    loadSeries(root),
  ]);
  return {
    items: parts.flatMap((part) => part.items),
    issues: parts.flatMap((part) => part.issues),
  };
}

function matchesFilter(
  content: Content,
  filter: ContentFilter | undefined,
): boolean {
  if (filter === undefined) return true;
  if (filter.category !== undefined && content.category !== filter.category) {
    return false;
  }
  if (filter.tag !== undefined && !content.tags.includes(filter.tag)) {
    return false;
  }
  return true;
}

function findChapterRef(
  series: SeriesContent,
  chapterSlug: string,
): ChapterRef | null {
  for (const section of series.sections) {
    const ref = section.chapters.find(
      (chapter) => chapter.slug === chapterSlug,
    );
    if (ref !== undefined) return ref;
  }
  return null;
}

/**
 * Reads and validates the local `content/` tree. Memoised per instance: the
 * first method call loads the whole tree once; malformed content makes every
 * read throw so a bad build fails loudly rather than rendering partial data.
 */
export class LocalContentRepository implements ContentRepository {
  private cache: Promise<LoadResult> | null = null;

  constructor(private readonly root: string) {}

  private load(): Promise<LoadResult> {
    this.cache ??= loadAll(this.root);
    return this.cache;
  }

  private async validItems(): Promise<LoadedItem[]> {
    const { items, issues } = await this.load();
    if (issues.length > 0) throw new ContentValidationError(issues);
    return items;
  }

  async list(filter?: ContentFilter): Promise<ContentSummary[]> {
    const items = await this.validItems();
    return items
      .filter((item) => matchesFilter(item.content, filter))
      .map((item) => toSummary(item.content));
  }

  async getBySlug(
    category: string,
    slug: string,
  ): Promise<ContentDetail | null> {
    const items = await this.validItems();
    const found = items.find(
      (item) =>
        item.content.category === category && item.content.slug === slug,
    );
    return found === undefined
      ? null
      : { meta: found.content, body: found.body };
  }

  async allSlugs(): Promise<ContentRoute[]> {
    const items = await this.validItems();
    return items.map((item) => ({
      category: item.content.category,
      slug: item.content.slug,
    }));
  }

  async getSeriesChapter(
    seriesSlug: string,
    chapterSlug: string,
  ): Promise<ChapterDetail | null> {
    const items = await this.validItems();
    const series = items.find(
      (item) =>
        item.content.slug === seriesSlug && item.content.kind === "series",
    );
    if (series === undefined || series.content.kind !== "series") return null;
    const ref = findChapterRef(series.content, chapterSlug);
    if (ref === null) return null;
    const abs = path.join(
      this.root,
      "series",
      seriesSlug,
      `${chapterSlug}.mdx`,
    );
    if (!(await exists(abs))) return null;
    const { content: body, data } = matter(await fs.readFile(abs, "utf8"));
    const description: unknown = data.description;
    return {
      seriesSlug,
      slug: chapterSlug,
      title: ref.title,
      body,
      ...(typeof description === "string" && { description }),
    };
  }
}

const EM_DASH = String.fromCharCode(0x2014);
const MDASH_ENTITY = ["&", "mdash", ";"].join("");
const PROSE_EXT = new Set([".md", ".mdx", ".json", ".yaml", ".yml"]);

async function walkFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readDir(dir)) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walkFiles(full)));
    else out.push(full);
  }
  return out;
}

/**
 * Bans the two AI-writing tells Hannah flagged (the em dash character and the
 * &mdash; entity) across every prose/JSON file in the tree.
 */
async function scanProseTells(root: string): Promise<ValidationIssue[]> {
  const issues: ValidationIssue[] = [];
  for (const abs of await walkFiles(root)) {
    if (!PROSE_EXT.has(path.extname(abs))) continue;
    const text = await fs.readFile(abs, "utf8");
    const file = path.relative(root, abs);
    if (text.includes(EM_DASH)) {
      issues.push({
        file,
        message:
          "em dash (U+2014) is banned; use a hyphen, comma, colon, or rewrite the sentence.",
      });
    }
    if (text.includes(MDASH_ENTITY)) {
      issues.push({
        file,
        message: `"${MDASH_ENTITY}" is banned (it renders an em dash); use a hyphen, comma, colon, or rewrite.`,
      });
    }
  }
  return issues;
}

/**
 * Collects every validation issue in a content tree without throwing: the
 * standalone `pnpm validate:content` gate reports all problems at once.
 */
export async function validateContentTree(
  root: string,
): Promise<ValidationIssue[]> {
  const [{ issues }, tells] = await Promise.all([
    loadAll(root),
    scanProseTells(root),
  ]);
  return [...issues, ...tells];
}
