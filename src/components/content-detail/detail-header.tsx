import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { CategoryIcon } from "@/components/content/taxonomy-icons";
import type { CategorySlug, Content } from "@/content";
import { displayDate } from "@/lib/content-detail/display-date";
import { categoryLabel, getCategories, tagLabel } from "@/lib/taxonomy";

import { CopyLinkButton } from "./copy-link-button";
import { FormatLabel } from "./format-label";

const CATEGORY_ICON_NAMES = new Map(
  getCategories().map((category) => [category.slug, category.icon]),
);

const CRUMB_LINK = "transition-colors hover:text-primary";

interface ChapterLabel {
  seriesTitle: string;
  index: number;
  total: number;
}

/** Chapters reuse their series' meta with their own title and description. */
type HeaderMeta = Pick<
  Content,
  "title" | "category" | "format" | "tags" | "publishedAt" | "updatedAt"
> & { description?: string };

interface DetailHeaderProps {
  meta: HeaderMeta;
  minutes?: number;
  chapter?: ChapterLabel;
}

function Breadcrumb({ category }: { category: CategorySlug }): ReactNode {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-2 text-sm text-muted-foreground">
        <li>
          <Link href="/browse/" className={CRUMB_LINK}>
            Browse
          </Link>
        </li>
        <li aria-hidden>
          <ChevronRight className="size-4" />
        </li>
        <li>
          <Link
            href={`/browse/?category=${category}`}
            className={`inline-flex items-center gap-2 ${CRUMB_LINK}`}
          >
            <CategoryIcon
              icon={CATEGORY_ICON_NAMES.get(category) ?? ""}
              className="size-4"
            />
            {categoryLabel(category)}
          </Link>
        </li>
      </ol>
    </nav>
  );
}

function MetaRow({ meta, minutes }: DetailHeaderProps): ReactNode {
  const dated = meta.updatedAt
    ? `Updated ${displayDate(meta.updatedAt)}`
    : `Published ${displayDate(meta.publishedAt)}`;
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
      <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <span>{dated}</span>
        {minutes === undefined ? null : (
          <span>{`${String(minutes)} min read`}</span>
        )}
      </p>
      <CopyLinkButton />
    </div>
  );
}

/** Title block shared by every content kind and by series chapters. */
export function DetailHeader(props: DetailHeaderProps): ReactNode {
  const { meta, chapter } = props;
  return (
    <header className="border-b border-border pb-8">
      <Breadcrumb category={meta.category} />
      <div className="mt-8">
        <FormatLabel format={meta.format} />
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-balance md:text-5xl">
          {meta.title}
        </h1>
        {meta.description ? (
          <p className="mt-4 max-w-prose text-lg text-pretty text-muted-foreground">
            {meta.description}
          </p>
        ) : null}
      </div>
      <MetaRow {...props} />
      {meta.tags.length > 0 ? (
        <ul aria-label="Tags" className="mt-4 flex flex-wrap gap-2">
          {meta.tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex h-8 items-center rounded-full border border-border px-3 text-sm text-muted-foreground"
            >
              {tagLabel(tag)}
            </li>
          ))}
        </ul>
      ) : null}
      {chapter ? (
        <p className="mt-8 text-sm font-medium">
          {`${chapter.seriesTitle}, chapter ${String(chapter.index)} of ${String(chapter.total)}`}
        </p>
      ) : null}
    </header>
  );
}
