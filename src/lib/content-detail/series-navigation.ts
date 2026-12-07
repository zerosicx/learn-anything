import type { SeriesContent } from "@/content";

export type ChapterRef = SeriesContent["sections"][number]["chapters"][number];

interface ChapterPosition {
  /** 1-based position across every section. */
  index: number;
  total: number;
  previous: ChapterRef | null;
  next: ChapterRef | null;
}

/** Where a chapter sits in its series manifest, with its neighbours. */
export function chapterPosition(
  series: SeriesContent,
  chapterSlug: string,
): ChapterPosition | null {
  const chapters = series.sections.flatMap((section) => section.chapters);
  const at = chapters.findIndex((chapter) => chapter.slug === chapterSlug);
  if (at === -1) return null;
  return {
    index: at + 1,
    total: chapters.length,
    previous: chapters[at - 1] ?? null,
    next: chapters[at + 1] ?? null,
  };
}
