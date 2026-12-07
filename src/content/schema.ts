import { z } from "zod";

/*
  This module is the ONLY place Zod schema *values* live. Everything else
  depends on the plain TypeScript types inferred here (`Content`, …) and the
  `parseContent` / `safeParseContent` functions — never the Zod objects — so a
  Zod schema's internally-`any` generics never leak into the typed surface.
  (That is why this file is excluded from type-coverage; see package.json.)
*/

/**
 * Category taxonomy. Extend as Hannah adds topics; unknown categories fail
 * validation so the taxonomy stays honest.
 */
const categorySchema = z.enum([
  "software-engineering",
  "food-and-nutrition",
  "travel-and-plans",
]);
export const CATEGORY_SLUGS = categorySchema.options;
export type CategorySlug = z.infer<typeof categorySchema>;

/**
 * User-facing content format — the filter Hannah's audience browses by. This is
 * deliberately separate from `kind` (below): `format` is how a reader thinks
 * about a piece, `kind` is how the detail page lays it out. A `quiz` (kind) is
 * `interactive` (format); a `series` is a `tutorial`; a link round-up is a
 * `resource`. See internal/message-board.md for the decision.
 */
const formatSchema = z.enum(["tutorial", "video", "resource", "interactive"]);
export const CONTENT_FORMATS = formatSchema.options;
export type ContentFormat = z.infer<typeof formatSchema>;

const slug = z
  .string()
  .regex(/^[a-z0-9-]+$/, "must be kebab-case (a-z, 0-9, -)");

/** Fields every content item carries for the browse / search / detail chrome. */
const contentBase = z.object({
  slug,
  title: z.string().min(1),
  description: z.string().min(1),
  category: categorySchema,
  format: formatSchema,
  tags: z.array(z.string()).default([]),
  publishedAt: z.string().date(),
  updatedAt: z.string().date().optional(),
  draft: z.boolean().default(false),
  heroIcon: z.string().optional(),
});

const articleSchema = contentBase.extend({
  kind: z.literal("article"),
  /** Widget registry keys embedded in the co-located MDX body. */
  widgets: z.array(z.string()).default([]),
});
export type ArticleContent = z.infer<typeof articleSchema>;

const chapterRefSchema = z.object({
  slug,
  title: z.string().min(1),
  description: z.string().min(1).optional(),
});

const seriesSchema = contentBase.extend({
  kind: z.literal("series"),
  sections: z
    .array(
      z.object({
        label: z.string().min(1),
        chapters: z.array(chapterRefSchema).min(1),
      }),
    )
    .min(1),
});
export type SeriesContent = z.infer<typeof seriesSchema>;

const quizSchema = contentBase.extend({
  kind: z.literal("quiz"),
  questions: z
    .array(
      z.object({
        prompt: z.string().min(1),
        options: z.record(z.enum(["A", "B", "C", "D"]), z.string().min(1)),
      }),
    )
    .min(1),
  results: z.record(
    z.string(),
    z.object({
      title: z.string().min(1),
      icon: z.string().min(1),
      description: z.string().min(1),
      strengths: z.array(z.string()),
      growth: z.array(z.string()),
      tips: z.array(z.string()),
    }),
  ),
});
export type QuizContent = z.infer<typeof quizSchema>;

const ratingSchema = z.object({
  score: z.number().min(0).max(5),
  reviews: z.number().int().nonnegative(),
});

/** A place a reader can get directions to; `mapsQuery` feeds a Maps search. */
const placeSchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  mapsQuery: z.string().min(1),
  rating: ratingSchema.optional(),
});

const itinerarySchema = contentBase.extend({
  kind: z.literal("itinerary"),
  tripDate: z.string().date().optional(),
  notice: z
    .object({ title: z.string().min(1), body: z.string().min(1) })
    .optional(),
  stops: z
    .array(
      z.object({
        name: z.string().min(1),
        /** Label for the jump navigation when `name` is too long. */
        shortName: z.string().min(1).optional(),
        time: z.string().optional(),
        kind: z.enum(["drive", "stop", "cafe", "hotel"]),
        coords: z.tuple([z.number(), z.number()]).optional(),
        notes: z.string().optional(),
        area: z.string().min(1).optional(),
        duration: z.string().min(1).optional(),
        address: z.string().min(1).optional(),
        mapsQuery: z.string().min(1).optional(),
        rating: ratingSchema.optional(),
        extras: z.array(z.string().min(1)).default([]),
        backup: placeSchema.optional(),
      }),
    )
    .min(1),
});
export type ItineraryContent = z.infer<typeof itinerarySchema>;

/** The one discriminated union every content item parses to, keyed by `kind`. */
const contentSchema = z.discriminatedUnion("kind", [
  articleSchema,
  seriesSchema,
  quizSchema,
  itinerarySchema,
]);
export type Content = z.infer<typeof contentSchema>;
export type ContentKind = Content["kind"];

function formatError(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
}

export type ContentParse =
  { success: true; data: Content } | { success: false; error: string };

/** Validate unknown data against the content union, collecting a flat error. */
export function safeParseContent(data: unknown): ContentParse {
  const result = contentSchema.safeParse(data);
  return result.success
    ? { success: true, data: result.data }
    : { success: false, error: formatError(result.error) };
}

/** Validate-or-throw variant for happy-path callers (e.g. known-good data). */
export function parseContent(data: unknown): Content {
  return contentSchema.parse(data);
}

/** The subset of fields browse cards and the search index need. */
export interface ContentSummary {
  kind: ContentKind;
  slug: string;
  title: string;
  description: string;
  category: CategorySlug;
  format: ContentFormat;
  tags: string[];
  publishedAt: string;
  updatedAt?: string;
  draft: boolean;
  heroIcon?: string;
}

export function toSummary(content: Content): ContentSummary {
  const summary: ContentSummary = {
    kind: content.kind,
    slug: content.slug,
    title: content.title,
    description: content.description,
    category: content.category,
    format: content.format,
    tags: content.tags,
    publishedAt: content.publishedAt,
    draft: content.draft,
  };
  if (content.updatedAt !== undefined) summary.updatedAt = content.updatedAt;
  if (content.heroIcon !== undefined) summary.heroIcon = content.heroIcon;
  return summary;
}
