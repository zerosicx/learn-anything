import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  contentBody,
  widgetKeyFor,
} from "@/components/content-detail/content-body";
import type {
  ArticleContent,
  ItineraryContent,
  QuizContent,
  SeriesContent,
} from "@/content";

const base: Pick<
  ArticleContent,
  "description" | "category" | "format" | "tags" | "publishedAt" | "draft"
> = {
  description: "About it.",
  category: "software-engineering",
  format: "tutorial",
  tags: [],
  publishedAt: "2026-01-01",
  draft: false,
};

const article: ArticleContent = {
  ...base,
  kind: "article",
  slug: "notes",
  title: "Notes",
  widgets: [],
};

const series: SeriesContent = {
  ...base,
  kind: "series",
  slug: "dsa",
  title: "DSA",
  sections: [
    {
      label: "Foundations",
      chapters: [{ slug: "01-arrays", title: "Arrays" }],
    },
  ],
};

const quiz: QuizContent = {
  ...base,
  format: "interactive",
  kind: "quiz",
  slug: "work-style",
  title: "Work style",
  questions: [{ prompt: "Pick", options: { A: "a" } }],
  results: {},
};

const itinerary: ItineraryContent = {
  ...base,
  category: "travel-and-plans",
  kind: "itinerary",
  slug: "easter-trip-2026",
  title: "Easter trip",
  stops: [{ name: "Sydney", kind: "stop", extras: [] }],
};

describe("contentBody", () => {
  it("renders an article's MDX with headings and a reading time", async () => {
    const body = await contentBody(article, "## First\n\nSome words here.");
    render(body.content);
    expect(
      screen.getByRole("heading", { level: 2, name: "First" }),
    ).toBeVisible();
    expect(body.headings).toEqual([{ id: "first", text: "First" }]);
    expect(body.minutes).toBe(1);
  });

  it("renders a series as its chapter roadmap", async () => {
    const body = await contentBody(series, null);
    render(body.content);
    expect(screen.getByRole("link", { name: /Arrays/ })).toBeVisible();
    expect(body.headings).toEqual([]);
    expect(body.minutes).toBeUndefined();
  });

  it("shows an empty state for a data-driven item with no widget yet", async () => {
    const body = await contentBody(
      { ...itinerary, slug: "unplanned-trip" },
      null,
    );
    render(body.content);
    expect(
      screen.getByText("This interactive piece is not available yet."),
    ).toBeVisible();
  });
});

describe("widgetKeyFor", () => {
  it("keys data-driven items by kind and slug", () => {
    expect(widgetKeyFor(quiz)).toBe("quiz:work-style");
    expect(widgetKeyFor(itinerary)).toBe("itinerary:easter-trip-2026");
  });
});
