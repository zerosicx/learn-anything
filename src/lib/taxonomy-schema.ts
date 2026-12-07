import { z } from "zod";

import { CATEGORY_SLUGS, CONTENT_FORMATS } from "@/content/schema";

/*
  Zod schema *values* for the taxonomy registry live here (and are excluded from
  type-coverage, like src/content/schema.ts). Callers only see the inferred
  plain types and `parseTaxonomy`.
*/

const slug = z
  .string()
  .regex(/^[a-z0-9-]+$/, "must be kebab-case (a-z, 0-9, -)");

const categorySchema = z.object({
  slug: z.enum(CATEGORY_SLUGS),
  label: z.string().min(1),
  icon: z.string().min(1),
  order: z.number().int(),
});

const formatSchema = z.object({
  slug: z.enum(CONTENT_FORMATS),
  label: z.string().min(1),
});

const tagSchema = z.object({
  slug,
  label: z.string().min(1),
  group: z.string().min(1).optional(),
});

function requireExactly(
  ctx: z.RefinementCtx,
  path: string,
  expected: readonly string[],
  actual: string[],
): void {
  for (const slugValue of expected) {
    if (!actual.includes(slugValue)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [path],
        message: `missing ${path.slice(0, -1)} "${slugValue}"`,
      });
    }
  }
  const seen = new Set<string>();
  for (const slugValue of actual) {
    if (seen.has(slugValue)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [path],
        message: `duplicate ${path.slice(0, -1)} "${slugValue}"`,
      });
    }
    seen.add(slugValue);
  }
}

const taxonomySchema = z
  .object({
    categories: z.array(categorySchema),
    formats: z.array(formatSchema),
    tags: z.array(tagSchema),
  })
  .superRefine((value, ctx) => {
    requireExactly(
      ctx,
      "categories",
      CATEGORY_SLUGS,
      value.categories.map((c) => c.slug),
    );
    requireExactly(
      ctx,
      "formats",
      CONTENT_FORMATS,
      value.formats.map((f) => f.slug),
    );
    requireExactly(
      ctx,
      "tags",
      [],
      value.tags.map((t) => t.slug),
    );
  });

export type Taxonomy = z.infer<typeof taxonomySchema>;
export type Category = Taxonomy["categories"][number];
export type FormatOption = Taxonomy["formats"][number];
export type Tag = Taxonomy["tags"][number];

/** Validate unknown data as a taxonomy registry, throwing a flat error message. */
export function parseTaxonomy(data: unknown): Taxonomy {
  const result = taxonomySchema.safeParse(data);
  if (result.success) return result.data;
  const message = result.error.issues
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid taxonomy: ${message}`);
}
