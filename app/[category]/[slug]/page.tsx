import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { contentBody } from "@/components/content-detail/content-body";
import { DetailHeader } from "@/components/content-detail/detail-header";
import { DetailLayout } from "@/components/content-detail/detail-layout";
import { RelatedList } from "@/components/content-detail/related-list";
import { getContentRepository, toSummary } from "@/content";
import { relatedContent } from "@/lib/content-detail/related";
import { contentParams } from "@/lib/content-detail/static-params";

interface ContentPageProps {
  params: Promise<{ category: string; slug: string }>;
}

export function generateStaticParams() {
  return contentParams(getContentRepository());
}

async function loadDetail({ params }: ContentPageProps) {
  const { category, slug } = await params;
  const detail = await getContentRepository().getBySlug(category, slug);
  if (detail === null || detail.meta.draft) notFound();
  return detail;
}

export async function generateMetadata(
  props: ContentPageProps,
): Promise<Metadata> {
  const { meta } = await loadDetail(props);
  return { title: meta.title, description: meta.description };
}

export default async function ContentPage(
  props: ContentPageProps,
): Promise<ReactNode> {
  const { meta, body } = await loadDetail(props);
  const resolved = await contentBody(meta, body);
  const related = relatedContent(
    await getContentRepository().list(),
    toSummary(meta),
  );

  return (
    <DetailLayout
      header={<DetailHeader meta={meta} minutes={resolved.minutes} />}
      headings={resolved.headings}
      footer={<RelatedList items={related} />}
    >
      {resolved.content}
    </DetailLayout>
  );
}
