import type { ContentSummary } from "@/content";

function sharedTags(a: ContentSummary, b: ContentSummary): number {
  return a.tags.filter((tag) => b.tags.includes(tag)).length;
}

/**
 * Published items in the same category as `current`, most shared tags first.
 * The sort is stable, so ties keep repository order.
 */
export function relatedContent(
  all: ContentSummary[],
  current: ContentSummary,
  limit = 3,
): ContentSummary[] {
  return all
    .filter(
      (item) =>
        !item.draft &&
        item.category === current.category &&
        item.slug !== current.slug,
    )
    .sort((a, b) => sharedTags(b, current) - sharedTags(a, current))
    .slice(0, limit);
}
