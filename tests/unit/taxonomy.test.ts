import { describe, expect, it } from "vitest";

import {
  CATEGORY_SLUGS,
  CONTENT_FORMATS,
  getContentRepository,
  type ContentSummary,
} from "@/content";
import {
  categoryLabel,
  filterContent,
  findUnknownTags,
  formatLabel,
  getCategories,
  getFormats,
  getTags,
  categoryCountsFrom,
  formatCountsFrom,
  tagCountsFrom,
  tagLabel,
} from "@/lib/taxonomy";
import { parseTaxonomy } from "@/lib/taxonomy-schema";

const validTaxonomy = {
  categories: [
    {
      slug: "software-engineering",
      label: "Software Engineering",
      icon: "code",
      order: 1,
    },
    {
      slug: "food-and-nutrition",
      label: "Food & Nutrition",
      icon: "apple",
      order: 2,
    },
    {
      slug: "travel-and-plans",
      label: "Travel & plans",
      icon: "map",
      order: 3,
    },
  ],
  formats: [
    { slug: "tutorial", label: "Tutorial" },
    { slug: "video", label: "Video" },
    { slug: "resource", label: "Resource" },
    { slug: "interactive", label: "Interactive" },
  ],
  tags: [
    { slug: "react", label: "React", group: "software" },
    { slug: "nsw", label: "NSW" },
  ],
};

function summary(overrides: Partial<ContentSummary>): ContentSummary {
  return {
    kind: "article",
    slug: "item",
    title: "Item",
    description: "An item.",
    category: "software-engineering",
    format: "tutorial",
    tags: [],
    publishedAt: "2026-01-01",
    draft: false,
    ...overrides,
  };
}

const items: ContentSummary[] = [
  summary({ slug: "a", tags: ["react"], format: "tutorial" }),
  summary({ slug: "b", tags: ["react", "nsw"], format: "interactive" }),
  summary({
    slug: "c",
    category: "travel-and-plans",
    tags: ["nsw"],
    format: "resource",
  }),
];

describe("parseTaxonomy", () => {
  it("accepts a taxonomy that covers every category and format", () => {
    expect(parseTaxonomy(validTaxonomy).tags).toHaveLength(2);
  });

  it("rejects a missing category", () => {
    const bad = {
      ...validTaxonomy,
      categories: validTaxonomy.categories.slice(1),
    };
    expect(() => parseTaxonomy(bad)).toThrow(/software-engineering/);
  });

  it("rejects a category the schema does not know", () => {
    const bad = {
      ...validTaxonomy,
      categories: [
        ...validTaxonomy.categories,
        { slug: "games", label: "Games", icon: "gamepad", order: 4 },
      ],
    };
    expect(() => parseTaxonomy(bad)).toThrow(/games/);
  });

  it("rejects a missing format", () => {
    const bad = { ...validTaxonomy, formats: validTaxonomy.formats.slice(1) };
    expect(() => parseTaxonomy(bad)).toThrow(/tutorial/);
  });

  it("rejects duplicate tag slugs", () => {
    const bad = {
      ...validTaxonomy,
      tags: [...validTaxonomy.tags, { slug: "react", label: "React again" }],
    };
    expect(() => parseTaxonomy(bad)).toThrow(/duplicate/i);
  });

  it("rejects a tag slug that is not kebab-case", () => {
    const bad = {
      ...validTaxonomy,
      tags: [{ slug: "Road trip", label: "Road trip" }],
    };
    expect(() => parseTaxonomy(bad)).toThrow(/kebab-case/);
  });
});

describe("registry getters", () => {
  it("lists categories in order, matching the schema's category slugs", () => {
    expect(getCategories().map((c) => c.slug)).toEqual(
      [...getCategories()].sort((a, b) => a.order - b.order).map((c) => c.slug),
    );
    expect(
      getCategories()
        .map((c) => c.slug)
        .sort(),
    ).toEqual([...CATEGORY_SLUGS].sort());
  });

  it("lists every content format", () => {
    expect(
      getFormats()
        .map((f) => f.slug)
        .sort(),
    ).toEqual([...CONTENT_FORMATS].sort());
  });

  it("lists the seeded tags", () => {
    const slugs = getTags().map((t) => t.slug);
    expect(slugs).toContain("gluten-free");
    expect(slugs).toContain("road-trip");
  });
});

describe("labels", () => {
  it("labels categories and formats from the registry", () => {
    expect(categoryLabel("travel-and-plans")).toBe("Travel & plans");
    expect(formatLabel("interactive")).toBe("Interactive");
  });

  it("labels registered tags and falls back to the slug for unknown ones", () => {
    expect(tagLabel("gluten-free")).toBe("Gluten-Free");
    expect(tagLabel("not-registered")).toBe("not-registered");
  });
});

describe("filterContent", () => {
  it("returns everything with no filters", () => {
    expect(filterContent(items, {})).toHaveLength(3);
  });

  it("filters by category", () => {
    expect(
      filterContent(items, { category: "travel-and-plans" }).map((i) => i.slug),
    ).toEqual(["c"]);
  });

  it("filters by tag", () => {
    expect(filterContent(items, { tag: "react" }).map((i) => i.slug)).toEqual([
      "a",
      "b",
    ]);
  });

  it("filters by format, not kind", () => {
    expect(
      filterContent(items, { format: "interactive" }).map((i) => i.slug),
    ).toEqual(["b"]);
  });

  it("ANDs all facets together", () => {
    expect(
      filterContent(items, { tag: "nsw", format: "interactive" }).map(
        (i) => i.slug,
      ),
    ).toEqual(["b"]);
    expect(
      filterContent(items, { tag: "react", category: "travel-and-plans" }),
    ).toEqual([]);
  });
});

describe("counts", () => {
  const taxonomy = parseTaxonomy(validTaxonomy);

  it("counts tags, most used first", () => {
    const counts = tagCountsFrom(items, taxonomy).map((c) => [
      c.tag.slug,
      c.count,
    ]);
    expect(counts).toEqual([
      ["nsw", 2],
      ["react", 2],
    ]);
  });

  it("keeps registered tags with no content at zero", () => {
    expect(tagCountsFrom([], taxonomy).map((c) => c.count)).toEqual([0, 0]);
  });

  it("counts every category in registry order, including empty ones", () => {
    expect(
      categoryCountsFrom(items, taxonomy).map((c) => [
        c.category.slug,
        c.count,
      ]),
    ).toEqual([
      ["software-engineering", 2],
      ["food-and-nutrition", 0],
      ["travel-and-plans", 1],
    ]);
  });

  it("counts every format", () => {
    expect(
      formatCountsFrom(items, taxonomy).map((c) => [c.format.slug, c.count]),
    ).toEqual([
      ["tutorial", 1],
      ["video", 0],
      ["resource", 1],
      ["interactive", 1],
    ]);
  });
});

describe("findUnknownTags", () => {
  const taxonomy = parseTaxonomy(validTaxonomy);

  it("returns nothing when every tag is registered", () => {
    expect(findUnknownTags(items, taxonomy)).toEqual([]);
  });

  it("reports each unregistered tag with the item it came from", () => {
    const bad = [summary({ slug: "x", tags: ["react", "mystery"] })];
    expect(findUnknownTags(bad, taxonomy)).toEqual([
      { category: "software-engineering", slug: "x", tag: "mystery" },
    ]);
  });
});

describe("seed content", () => {
  it("only uses tags that are in the registry", async () => {
    const content = await getContentRepository().list();
    expect(findUnknownTags(content)).toEqual([]);
  });
});
