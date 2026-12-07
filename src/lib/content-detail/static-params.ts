import type { ContentRepository, ContentRoute } from "@/content";

interface ChapterRoute extends ContentRoute {
  chapter: string;
}

/** Every published item, for `app/[category]/[slug]` generateStaticParams. */
export async function contentParams(
  repository: ContentRepository,
): Promise<ContentRoute[]> {
  const items = await repository.list();
  return items
    .filter((item) => !item.draft)
    .map(({ category, slug }) => ({ category, slug }));
}

/** Every chapter of every published series, in manifest order. */
export async function chapterParams(
  repository: ContentRepository,
): Promise<ChapterRoute[]> {
  const routes: ChapterRoute[] = [];
  for (const item of await repository.list()) {
    if (item.kind !== "series" || item.draft) continue;
    const detail = await repository.getBySlug(item.category, item.slug);
    if (detail?.meta.kind !== "series") continue;
    for (const section of detail.meta.sections) {
      for (const { slug: chapter } of section.chapters) {
        routes.push({ category: item.category, slug: item.slug, chapter });
      }
    }
  }
  return routes;
}
