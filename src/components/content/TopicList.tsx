import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { browseHref } from "@/components/browse/browse-filters";
import type { ContentSummary } from "@/content";
import { categoryCountsFrom } from "@/lib/taxonomy";

import { CategoryIcon } from "./taxonomy-icons";

/** Every category as a row linking to browse filtered to it, with its item count. */
export function TopicList({ items }: { items: ContentSummary[] }) {
  return (
    <ul aria-label="Topics" className="divide-y border-y">
      {categoryCountsFrom(items).map(({ category, count }) => (
        <li key={category.slug}>
          <Link
            href={browseHref({}, "category", category.slug)}
            className="group flex items-center gap-4 px-4 py-4 transition-colors duration-150 ease-out outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-card text-muted-foreground">
              <CategoryIcon icon={category.icon} className="size-5" />
            </span>
            <span className="font-medium">{category.label}</span>
            <span className="ml-auto text-sm tabular-nums text-muted-foreground">
              {count}
            </span>
            <ChevronRight
              className="size-4 text-muted-foreground transition-transform duration-150 ease-out group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
