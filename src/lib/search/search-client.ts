import MiniSearch from "minisearch";

import {
  SEARCH_INDEX_FILE,
  SEARCH_OPTIONS,
  type SearchDocument,
} from "./search-options";

export type { SearchDocument };

export interface SearchFilters {
  category?: string;
  tag?: string;
  format?: string;
}

export interface SearchClient {
  /** Ranked hits for `query`; an empty query lists everything by title. */
  search(query: string, filters?: SearchFilters): SearchDocument[];
}

type Fetcher = (url: string) => Promise<Response>;

function matchesFilters(doc: SearchDocument, filters: SearchFilters): boolean {
  return (
    (filters.category === undefined || doc.category === filters.category) &&
    (filters.tag === undefined || doc.tags.includes(filters.tag)) &&
    (filters.format === undefined || doc.format === filters.format)
  );
}

function toDocument(hit: Record<string, unknown>): SearchDocument {
  return {
    id: String(hit["id"]),
    title: String(hit["title"]),
    description: String(hit["description"]),
    category: String(hit["category"]),
    format: String(hit["format"]),
    tags: Array.isArray(hit["tags"]) ? hit["tags"].map(String) : [],
    tagLabels: Array.isArray(hit["tagLabels"])
      ? hit["tagLabels"].map(String)
      : [],
    href: String(hit["href"]),
  };
}

export function createSearchClient(serializedIndex: string): SearchClient {
  const index = MiniSearch.loadJSON<SearchDocument>(
    serializedIndex,
    SEARCH_OPTIONS,
  );
  return {
    search(query, filters = {}) {
      const keep = (hit: Record<string, unknown>): boolean =>
        matchesFilters(toDocument(hit), filters);
      if (query.trim() === "") {
        return index
          .search(MiniSearch.wildcard, { filter: (hit) => keep(hit) })
          .map((hit) => toDocument(hit))
          .sort((a, b) => a.title.localeCompare(b.title));
      }
      return index
        .search(query, { filter: (hit) => keep(hit) })
        .map((hit) => toDocument(hit));
    },
  };
}

/** Fetches the build-time index; the base path keeps it working on GitHub Pages. */
export async function loadSearchClient(
  basePath: string = process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  fetcher: Fetcher = (url) => fetch(url),
): Promise<SearchClient> {
  const response = await fetcher(`${basePath}/${SEARCH_INDEX_FILE}`);
  if (!response.ok) {
    throw new Error(`Search index request failed (${String(response.status)})`);
  }
  return createSearchClient(await response.text());
}
