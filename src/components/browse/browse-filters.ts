import { getCategories, getFormats, getTags } from "@/lib/taxonomy";

const FACETS = ["category", "format", "tag"] as const;
export type Facet = (typeof FACETS)[number];

export type BrowseFilters = Partial<Record<Facet, string>>;

const knownValues: Record<Facet, ReadonlySet<string>> = {
  category: new Set(getCategories().map((item) => item.slug)),
  format: new Set(getFormats().map((item) => item.slug)),
  tag: new Set(getTags().map((item) => item.slug)),
};

/**
 * Reads browse facets from the URL, ignoring values the taxonomy does not know.
 * Accepts `null` because Next types `useSearchParams()` as nullable when a
 * `pages/` directory exists.
 */
export function parseBrowseFilters(
  params: Pick<URLSearchParams, "get"> | null,
): BrowseFilters {
  const filters: BrowseFilters = {};
  if (params === null) return filters;
  for (const facet of FACETS) {
    const value = params.get(facet);
    if (value !== null && knownValues[facet].has(value)) filters[facet] = value;
  }
  return filters;
}

/**
 * The browse URL after choosing `value` for `facet`: choosing the selected
 * value again clears it, and an undefined value clears the facet.
 */
export function browseHref(
  filters: BrowseFilters,
  facet: Facet,
  value?: string,
): string {
  const next: BrowseFilters = {
    ...filters,
    [facet]: filters[facet] === value ? undefined : value,
  };
  const params = new URLSearchParams();
  for (const key of FACETS) {
    const nextValue = next[key];
    if (nextValue !== undefined) params.set(key, nextValue);
  }
  const query = params.toString();
  return query === "" ? "/browse/" : `/browse/?${query}`;
}
