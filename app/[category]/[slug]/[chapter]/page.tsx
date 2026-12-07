import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { ChapterNav } from "@/components/content-detail/chapter-nav";
import { proseBody } from "@/components/content-detail/content-body";
import { DetailHeader } from "@/components/content-detail/detail-header";
import { DetailLayout } from "@/components/content-detail/detail-layout";
import { RelatedList } from "@/components/content-detail/related-list";
import { getContentRepository, toSummary } from "@/content";
import { relatedContent } from "@/lib/content-detail/related";
import { chapterPosition } from "@/lib/content-detail/series-navigation";
import { chapterParams } from "@/lib/content-detail/static-params";

interface ChapterPageProps {
  params: Promise<{ category: string; slug: string; chapter: string }>;
}

export function generateStaticParams() {
  return chapterParams(getContentRepository());
}

async function loadChapter({ params }: ChapterPageProps) {
  const { category, slug, chapter } = await params;
  const repository = getContentRepository();
  const series = await repository.getBySlug(category, slug);
  if (series?.meta.kind !== "series" || series.meta.draft) notFound();
  const detail = await repository.getSeriesChapter(slug, chapter);
  const position = chapterPosition(series.meta, chapter);
  if (detail === null || position === null) notFound();
  return { series: series.meta, detail, position };
}

export async function generateMetadata(
  props: ChapterPageProps,
): Promise<Metadata> {
  const { series, detail } = await loadChapter(props);
  return {
    title: `${detail.title} | ${series.title}`,
    description: detail.description ?? series.description,
  };
}

export default async function ChapterPage(
  props: ChapterPageProps,
): Promise<ReactNode> {
  const { series, detail, position } = await loadChapter(props);
  const resolved = await proseBody(detail.body);
  const related = relatedContent(
    await getContentRepository().list(),
    toSummary(series),
  );

  return (
    <DetailLayout
      header={
        <DetailHeader
          meta={{
            ...series,
            title: detail.title,
            description: detail.description,
          }}
          minutes={resolved.minutes}
          chapter={{
            seriesTitle: series.title,
            index: position.index,
            total: position.total,
          }}
        />
      }
      headings={resolved.headings}
      footer={
        <>
          <ChapterNav
            basePath={`/${series.category}/${series.slug}`}
            previous={position.previous}
            next={position.next}
          />
          <RelatedList items={related} />
        </>
      }
    >
      {resolved.content}
    </DetailLayout>
  );
}
