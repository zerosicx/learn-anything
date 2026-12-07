"use client";

import { SearchX, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";

import { ContentCard } from "@/components/content/ContentCard";
import { CategoryIcon, FormatIcon } from "@/components/content/taxonomy-icons";
import { Button } from "@/components/ui/button";
import type { ContentSummary } from "@/content";
import {
  categoryCountsFrom,
  filterContent,
  formatCountsFrom,
  tagCountsFrom,
} from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

import {
  browseHref,
  parseBrowseFilters,
  type BrowseFilters,
} from "./browse-filters";
import { FilterChip } from "./FilterChip";

interface BrowseViewProps {
  items: ContentSummary[];
}

/**
 * The browse page body. Filters live in the URL (`?category=&format=&tag=`)
 * and are applied here on the client, because a static export cannot read
 * query parameters at build time.
 */
export function BrowseView({ items }: BrowseViewProps) {
  const filters = parseBrowseFilters(useSearchParams());
  const [filtersOpen, setFiltersOpen] = useState(false);
  const results = filterContent(items, filters);
  const activeCount = Object.keys(filters).length;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-3">
        <Button
          variant="outline"
          size="lg"
          className="lg:hidden"
          aria-expanded={filtersOpen}
          aria-controls="browse-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal aria-hidden />
          Filters
          {activeCount > 0 && (
            <span className="tabular-nums text-muted-foreground">
              {activeCount}
            </span>
          )}
        </Button>
        <FilterPanel
          items={items}
          filters={filters}
          className={filtersOpen ? "mt-8 flex lg:mt-0" : "hidden lg:flex"}
        />
      </div>
      <div className="min-w-0 lg:col-span-9">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Showing {results.length} of {items.length}
        </p>
        {results.length > 0 ? (
          <ul
            aria-label="Results"
            className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {results.map((item) => (
              <li key={`${item.category}/${item.slug}`}>
                <ContentCard item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}

interface FilterPanelProps {
  items: ContentSummary[];
  filters: BrowseFilters;
  className: string;
}

/** Counts for each facet respect the other active facets, so they predict results. */
function FilterPanel({ items, filters, className }: FilterPanelProps) {
  const forCategory = filterContent(items, { ...filters, category: undefined });
  const forFormat = filterContent(items, { ...filters, format: undefined });
  const forTag = filterContent(items, { ...filters, tag: undefined });
  const tags = tagCountsFrom(forTag)
    .filter(({ tag, count }) => count > 0 || filters.tag === tag.slug)
    .sort((a, b) => a.tag.label.localeCompare(b.tag.label));

  return (
    <section
      id="browse-filters"
      aria-label="Filters"
      className={cn("flex-col gap-8", className)}
    >
      <FacetGroup title="Topic">
        <FilterChip
          href={browseHref(filters, "category")}
          label="Everything"
          count={forCategory.length}
          selected={filters.category === undefined}
        />
        {categoryCountsFrom(forCategory).map(({ category, count }) => (
          <FilterChip
            key={category.slug}
            href={browseHref(filters, "category", category.slug)}
            label={category.label}
            count={count}
            selected={filters.category === category.slug}
            icon={<CategoryIcon icon={category.icon} className="size-4" />}
          />
        ))}
      </FacetGroup>
      <FacetGroup title="Format">
        {formatCountsFrom(forFormat).map(({ format, count }) => (
          <FilterChip
            key={format.slug}
            href={browseHref(filters, "format", format.slug)}
            label={format.label}
            count={count}
            selected={filters.format === format.slug}
            icon={<FormatIcon format={format.slug} className="size-4" />}
          />
        ))}
      </FacetGroup>
      <FacetGroup title="Tags">
        {tags.map(({ tag, count }) => (
          <FilterChip
            key={tag.slug}
            href={browseHref(filters, "tag", tag.slug)}
            label={tag.label}
            count={count}
            selected={filters.tag === tag.slug}
            pill
          />
        ))}
      </FacetGroup>
    </section>
  );
}

function FacetGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h2 className="text-sm font-medium">{title}</h2>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-4 flex flex-col items-start rounded-xl border border-dashed p-6">
      <SearchX className="size-5 text-muted-foreground" aria-hidden />
      <p className="mt-4 text-muted-foreground">
        Nothing matches these filters.
      </p>
      <Button asChild variant="outline" size="sm" className="mt-4">
        <Link href="/browse/" scroll={false}>
          Clear filters
        </Link>
      </Button>
    </div>
  );
}
