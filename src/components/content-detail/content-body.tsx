import type { ReactNode } from "react";

import type { Content, ItineraryContent, QuizContent } from "@/content";
import { readingMinutes } from "@/lib/content-detail/reading-time";
import { extractHeadings, type Heading } from "@/lib/mdx/headings";
import { renderMdx } from "@/lib/mdx/render-mdx";

import { InteractiveBody } from "./interactive-body";
import { SeriesHub } from "./series-hub";

interface ResolvedBody {
  content: ReactNode;
  headings: Heading[];
  /** Only prose has a meaningful reading time. */
  minutes?: number;
}

/** Data-driven items render the widget registered as `<kind>:<slug>`. */
export function widgetKeyFor(meta: QuizContent | ItineraryContent): string {
  return `${meta.kind}:${meta.slug}`;
}

export async function proseBody(source: string): Promise<ResolvedBody> {
  return {
    content: await renderMdx(source),
    headings: extractHeadings(source),
    minutes: readingMinutes(source),
  };
}

/** The body that matches an item's `kind`. */
export async function contentBody(
  meta: Content,
  body: string | null,
): Promise<ResolvedBody> {
  switch (meta.kind) {
    case "article":
      return proseBody(body ?? "");
    case "series":
      return { content: <SeriesHub series={meta} />, headings: [] };
    case "quiz":
    case "itinerary":
      return {
        content: <InteractiveBody widgetKey={widgetKeyFor(meta)} data={meta} />,
        headings: [],
      };
  }
}
