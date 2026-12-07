import Link from "next/link";
import type { ReactNode } from "react";

import type { SeriesContent } from "@/content";

/** Chapters numbered continuously across sections. */
function numberedSections(series: SeriesContent) {
  let number = 0;
  return series.sections.map((section) => ({
    label: section.label,
    chapters: section.chapters.map((chapter) => ({
      ...chapter,
      number: (number += 1),
    })),
  }));
}

/** The roadmap of a series: each section with a grid of numbered chapters. */
export function SeriesHub({ series }: { series: SeriesContent }): ReactNode {
  return (
    <div className="flex flex-col gap-12 text-base">
      {numberedSections(series).map((section) => (
        <section key={section.label}>
          <h2 className="text-2xl font-semibold tracking-tight">
            {section.label}
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {section.chapters.map((chapter) => (
              <li key={chapter.slug}>
                <Link
                  href={`/${series.category}/${series.slug}/${chapter.slug}/`}
                  className="flex h-full items-baseline gap-4 rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary"
                >
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {chapter.number}
                  </span>
                  <span className="flex flex-col gap-2">
                    <span className="text-lg font-medium">{chapter.title}</span>
                    {chapter.description ? (
                      <span className="text-sm text-muted-foreground">
                        {chapter.description}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
