import type { Content, ContentSummary } from "./schema";

/** Narrowing passed to `list()`. Both facets are optional and ANDed together. */
export interface ContentFilter {
  category?: string;
  tag?: string;
}

/** A resolved content item: its validated metadata plus the raw MDX body. */
export interface ContentDetail {
  /** The validated discriminated-union item (carries structured data). */
  meta: Content;
  /** Raw MDX body for prose kinds (`article`); `null` for data-only kinds. */
  body: string | null;
}

/** A single chapter inside a `series`, resolved from the series manifest. */
export interface ChapterDetail {
  seriesSlug: string;
  slug: string;
  title: string;
  /** Optional `description` from the chapter's frontmatter. */
  description?: string;
  body: string;
}

/** A top-level route, used to drive `generateStaticParams`. */
export interface ContentRoute {
  category: string;
  slug: string;
}

/**
 * The seam between the app and wherever content lives. The local adapter reads
 * the `content/` tree today; a future DB adapter implements the same contract
 * with no call-site change (see `getContentRepository`).
 */
export interface ContentRepository {
  list(filter?: ContentFilter): Promise<ContentSummary[]>;
  getBySlug(category: string, slug: string): Promise<ContentDetail | null>;
  allSlugs(): Promise<ContentRoute[]>;
  getSeriesChapter(
    seriesSlug: string,
    chapterSlug: string,
  ): Promise<ChapterDetail | null>;
}
