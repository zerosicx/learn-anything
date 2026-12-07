import path from "node:path";

import { LocalContentRepository } from "./local-repository";
import type { ContentRepository } from "./repository";

/**
 * The single factory the app imports. It returns the local `content/` adapter
 * today; swapping to a database later means constructing a different
 * implementation here — no call-site changes anywhere else.
 */
let instance: ContentRepository | null = null;

export function getContentRepository(): ContentRepository {
  instance ??= new LocalContentRepository(path.join(process.cwd(), "content"));
  return instance;
}

export { validateContentTree, type ValidationIssue } from "./local-repository";
export type {
  ChapterDetail,
  ContentDetail,
  ContentFilter,
  ContentRepository,
  ContentRoute,
} from "./repository";
export {
  CATEGORY_SLUGS,
  CONTENT_FORMATS,
  parseContent,
  safeParseContent,
  toSummary,
  type ArticleContent,
  type CategorySlug,
  type Content,
  type ContentFormat,
  type ContentKind,
  type ContentParse,
  type ContentSummary,
  type ItineraryContent,
  type QuizContent,
  type SeriesContent,
} from "./schema";
