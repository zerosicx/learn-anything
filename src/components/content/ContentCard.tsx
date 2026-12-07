import Link from "next/link";

import type { ContentSummary } from "@/content";
import { getCategories, getFormats } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

import { CategoryIcon, FormatIcon } from "./taxonomy-icons";

const categories = new Map(getCategories().map((item) => [item.slug, item]));
const formatLabels = new Map(
  getFormats().map((item) => [item.slug, item.label]),
);

function contentHref(item: Pick<ContentSummary, "category" | "slug">) {
  return `/${item.category}/${item.slug}/`;
}

/** A browse result: the whole card is one link to the item's detail page. */
export function ContentCard({ item }: { item: ContentSummary }) {
  const category = categories.get(item.category);
  return (
    <article className="relative flex h-full flex-col rounded-xl border bg-card p-6 text-card-foreground transition-colors duration-150 ease-out hover:border-foreground/20">
      <p
        className={cn(
          "flex items-center gap-2 text-sm text-muted-foreground",
          item.format === "interactive" && "text-primary",
        )}
      >
        <FormatIcon format={item.format} className="size-4" />
        {formatLabels.get(item.format)}
      </p>
      <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">
        <Link
          href={contentHref(item)}
          className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {item.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
        {item.description}
      </p>
      {category && (
        <p className="mt-auto flex items-center gap-2 pt-6 text-sm text-muted-foreground">
          <CategoryIcon icon={category.icon} className="size-4" />
          {category.label}
        </p>
      )}
    </article>
  );
}
