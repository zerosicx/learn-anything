import type { Options } from "minisearch";

/** The shape stored per item in the index and returned with every hit. */
export interface SearchDocument {
  id: string;
  title: string;
  description: string;
  category: string;
  format: string;
  tags: string[];
  tagLabels: string[];
  /** Route without the deployment base path; `next/link` and the router add it. */
  href: string;
}

export const SEARCH_INDEX_FILE = "search-index.json";

/** Shared by build time and the browser so the serialised index loads back identically. */
export const SEARCH_OPTIONS = {
  fields: ["title", "description", "tagLabels"],
  storeFields: [
    "title",
    "description",
    "category",
    "format",
    "tags",
    "tagLabels",
    "href",
  ],
  searchOptions: {
    boost: { title: 3, tagLabels: 2 },
    prefix: true,
    fuzzy: 0.2,
    combineWith: "AND",
  },
} satisfies Options<SearchDocument>;
