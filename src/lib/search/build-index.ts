import MiniSearch from "minisearch";

import type { ContentSummary } from "@/content";
import { getTags } from "@/lib/taxonomy";

import { SEARCH_OPTIONS, type SearchDocument } from "./search-options";

/** Published items only, sorted by id so the index never depends on read order. */
export function toSearchDocuments(content: ContentSummary[]): SearchDocument[] {
  const labels = new Map(getTags().map((tag) => [tag.slug, tag.label]));
  return content
    .filter((item) => !item.draft)
    .map((item) => ({
      id: `${item.category}/${item.slug}`,
      title: item.title,
      description: item.description,
      category: item.category,
      format: item.format,
      tags: item.tags,
      tagLabels: item.tags.map((tag) => labels.get(tag) ?? tag),
      href: `/${item.category}/${item.slug}/`,
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Serialised MiniSearch index, ready to be written to `public/search-index.json`. */
export function buildSearchIndex(content: ContentSummary[]): string {
  const index = new MiniSearch<SearchDocument>(SEARCH_OPTIONS);
  index.addAll(toSearchDocuments(content));
  return JSON.stringify(index);
}
