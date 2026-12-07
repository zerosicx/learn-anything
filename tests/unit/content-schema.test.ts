import { describe, expect, it } from "vitest";

import {
  CONTENT_FORMATS,
  parseContent,
  safeParseContent,
  toSummary,
} from "@/content/schema";

const baseFields = {
  slug: "lazy-loading",
  title: "Lazy loading",
  description: "A short demo of deferring work.",
  category: "software-engineering",
  format: "tutorial",
  tags: ["JavaScript", "Performance"],
  publishedAt: "2026-01-15",
};

const article = { ...baseFields, kind: "article", widgets: ["demo:lazy"] };

const series = {
  ...baseFields,
  slug: "dsa",
  title: "Data structures & algorithms",
  kind: "series",
  sections: [
    {
      label: "Foundations",
      chapters: [{ slug: "intro", title: "Introduction" }],
    },
  ],
};

const quiz = {
  ...baseFields,
  slug: "work-style",
  title: "Work-style quiz",
  format: "interactive",
  kind: "quiz",
  questions: [
    { prompt: "Pick one", options: { A: "a", B: "b", C: "c", D: "d" } },
  ],
  results: {
    organizer: {
      title: "Organizer",
      icon: "list",
      description: "You plan.",
      strengths: ["structure"],
      growth: ["flexibility"],
      tips: ["relax"],
    },
  },
};

const itinerary = {
  ...baseFields,
  slug: "easter-trip",
  title: "Easter trip",
  category: "travel-and-plans",
  format: "resource",
  kind: "itinerary",
  stops: [
    { name: "Depart", kind: "drive", coords: [-33.8, 151.2], notes: "early" },
  ],
};

describe("ContentFormat (taxonomy)", () => {
  it("exposes the four user-facing formats", () => {
    expect([...CONTENT_FORMATS]).toEqual([
      "tutorial",
      "video",
      "resource",
      "interactive",
    ]);
  });

  it("accepts every declared format on a content item", () => {
    for (const format of CONTENT_FORMATS) {
      expect(safeParseContent({ ...article, format }).success).toBe(true);
    }
  });

  it("rejects a value that is not a known format", () => {
    expect(safeParseContent({ ...article, format: "podcast" }).success).toBe(
      false,
    );
  });
});

describe("Content schema: valid fixtures per kind", () => {
  it("parses a valid article", () => {
    expect(safeParseContent(article).success).toBe(true);
  });

  it("parses a valid series", () => {
    expect(safeParseContent(series).success).toBe(true);
  });

  it("parses a valid quiz", () => {
    expect(safeParseContent(quiz).success).toBe(true);
  });

  it("parses a valid itinerary", () => {
    expect(safeParseContent(itinerary).success).toBe(true);
  });

  it("keeps an optional description on series chapters", () => {
    const parsed = parseContent({
      ...series,
      sections: [
        {
          label: "Foundations",
          chapters: [
            { slug: "intro", title: "Introduction", description: "Start." },
          ],
        },
      ],
    });
    expect(
      parsed.kind === "series" && parsed.sections[0]?.chapters[0]?.description,
    ).toBe("Start.");
  });

  it("keeps format independent of kind", () => {
    const parsed = parseContent(article);
    expect(parsed.format).toBe("tutorial");
    expect(parsed.kind).toBe("article");
  });

  it("defaults tags and draft when omitted", () => {
    const parsed = parseContent({
      slug: "x",
      title: "X",
      description: "d",
      category: "software-engineering",
      format: "tutorial",
      publishedAt: "2026-01-15",
      kind: "article",
    });
    expect(parsed.tags).toEqual([]);
    expect(parsed.draft).toBe(false);
  });
});

describe("Itinerary schema", () => {
  it("parses an itinerary with a notice, places, ratings and a backup", () => {
    const parsed = parseContent({
      ...itinerary,
      tripDate: "2026-04-03",
      notice: { title: "Heads up", body: "Call ahead." },
      stops: [
        {
          name: "Bellyfish Cafe",
          shortName: "Bellyfish",
          kind: "cafe",
          time: "12:15 PM",
          area: "Terrigal",
          duration: "60 min stop",
          address: "112 Terrigal Esplanade",
          mapsQuery: "Bellyfish Cafe Terrigal",
          rating: { score: 4.5, reviews: 932 },
          extras: ["Gluten-free options"],
          backup: {
            name: "Tommy's Cafe",
            address: "1a Gertrude Pl, Gosford",
            mapsQuery: "Tommy's Cafe Gosford",
            rating: { score: 4.4, reviews: 1027 },
          },
        },
      ],
    });
    expect(parsed.kind === "itinerary" && parsed.stops[0]?.backup?.name).toBe(
      "Tommy's Cafe",
    );
    expect(parsed.kind === "itinerary" && parsed.tripDate).toBe("2026-04-03");
  });

  it("defaults itinerary stop extras to an empty list", () => {
    const parsed = parseContent(itinerary);
    expect(parsed.kind === "itinerary" && parsed.stops[0]?.extras).toEqual([]);
  });
});

describe("Content schema: invalid fixtures are rejected", () => {
  it("rejects an unknown kind", () => {
    expect(safeParseContent({ ...article, kind: "podcast" }).success).toBe(
      false,
    );
  });

  it("rejects a missing format", () => {
    expect(
      safeParseContent({
        slug: "x",
        title: "X",
        description: "d",
        category: "software-engineering",
        publishedAt: "2026-01-15",
        kind: "article",
      }).success,
    ).toBe(false);
  });

  it("rejects an uppercase or spaced slug", () => {
    expect(safeParseContent({ ...article, slug: "Bad Slug" }).success).toBe(
      false,
    );
  });

  it("rejects an unknown category", () => {
    expect(safeParseContent({ ...article, category: "x" }).success).toBe(false);
  });

  it("rejects a non-date publishedAt", () => {
    expect(
      safeParseContent({ ...article, publishedAt: "15/01/2026" }).success,
    ).toBe(false);
  });

  it("rejects an itinerary rating above five", () => {
    const result = safeParseContent({
      ...itinerary,
      stops: [
        { name: "Lookout", kind: "stop", rating: { score: 6, reviews: 1 } },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("reports a readable error path", () => {
    const outcome = safeParseContent({ ...article, slug: "Bad Slug" });
    expect(outcome.success).toBe(false);
    if (!outcome.success) expect(outcome.error).toContain("slug");
  });
});

describe("toSummary", () => {
  it("projects a content item to its browse/search chrome fields", () => {
    const summary = toSummary(parseContent(quiz));
    expect(summary).toMatchObject({
      kind: "quiz",
      slug: "work-style",
      format: "interactive",
      category: "software-engineering",
    });
    expect("questions" in summary).toBe(false);
  });
});
