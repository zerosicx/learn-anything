import type { CategorySlug, ContentFormat, ContentSummary } from "@/content";

import taxonomyData from "../../content/_meta/taxonomy.json";

import {
  parseTaxonomy,
  type Category,
  type FormatOption,
  type Tag,
  type Taxonomy,
} from "./taxonomy-schema";

/** Browse facets. Every facet is optional; all supplied facets are ANDed. */
interface ContentFilters {
  category?: string;
  tag?: string;
  format?: string;
}

interface TagCount {
  tag: Tag;
  count: number;
}

interface CategoryCount {
  category: Category;
  count: number;
}

interface FormatCount {
  format: FormatOption;
  count: number;
}

interface UnknownTag {
  category: string;
  slug: string;
  tag: string;
}

let cached: Taxonomy | null = null;

/** The validated registry from `content/_meta/taxonomy.json`, parsed once. */
function getTaxonomy(): Taxonomy {
  cached ??= parseTaxonomy(taxonomyData);
  return cached;
}

export function getCategories(): Category[] {
  return [...getTaxonomy().categories].sort((a, b) => a.order - b.order);
}

export function getFormats(): FormatOption[] {
  return getTaxonomy().formats;
}

export function getTags(): Tag[] {
  return getTaxonomy().tags;
}

export function categoryLabel(slug: CategorySlug): string {
  return (
    getTaxonomy().categories.find((category) => category.slug === slug)
      ?.label ?? slug
  );
}

export function formatLabel(slug: ContentFormat): string {
  return (
    getTaxonomy().formats.find((format) => format.slug === slug)?.label ?? slug
  );
}

/** Content may carry tags the registry has not caught up with yet; show the slug. */
export function tagLabel(slug: string): string {
  return getTaxonomy().tags.find((tag) => tag.slug === slug)?.label ?? slug;
}

/** Filter content on category, tag and format (never `kind`, which is layout-only). */
export function filterContent(
  content: ContentSummary[],
  filters: ContentFilters,
): ContentSummary[] {
  return content.filter(
    (item) =>
      (filters.category === undefined || item.category === filters.category) &&
      (filters.tag === undefined || item.tags.includes(filters.tag)) &&
      (filters.format === undefined || item.format === filters.format),
  );
}

/** Registered tags with their usage count, most used first then alphabetical. */
export function tagCountsFrom(
  content: ContentSummary[],
  taxonomy: Taxonomy = getTaxonomy(),
): TagCount[] {
  return taxonomy.tags
    .map((tag) => ({
      tag,
      count: content.filter((item) => item.tags.includes(tag.slug)).length,
    }))
    .sort(
      (a, b) => b.count - a.count || a.tag.label.localeCompare(b.tag.label),
    );
}

/** Every category, in registry order, with its usage count. */
export function categoryCountsFrom(
  content: ContentSummary[],
  taxonomy: Taxonomy = getTaxonomy(),
): CategoryCount[] {
  return [...taxonomy.categories]
    .sort((a, b) => a.order - b.order)
    .map((category) => ({
      category,
      count: content.filter((item) => item.category === category.slug).length,
    }));
}

/** Every format, in registry order, with its usage count. */
export function formatCountsFrom(
  content: ContentSummary[],
  taxonomy: Taxonomy = getTaxonomy(),
): FormatCount[] {
  return taxonomy.formats.map((format) => ({
    format,
    count: content.filter((item) => item.format === format.slug).length,
  }));
}

/** Tags used by content that are missing from the registry (keeps taxonomy honest). */
export function findUnknownTags(
  content: ContentSummary[],
  taxonomy: Taxonomy = getTaxonomy(),
): UnknownTag[] {
  const known = new Set(taxonomy.tags.map((tag) => tag.slug));
  return content.flatMap((item) =>
    item.tags
      .filter((tag) => !known.has(tag))
      .map((tag) => ({ category: item.category, slug: item.slug, tag })),
  );
}
