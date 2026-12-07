import type { ContentSummary } from "@/content";

export function summary(overrides: Partial<ContentSummary>): ContentSummary {
  return {
    kind: "article",
    slug: "item",
    title: "Item",
    description: "A description.",
    category: "software-engineering",
    format: "tutorial",
    tags: [],
    publishedAt: "2026-01-01",
    draft: false,
    ...overrides,
  };
}

export const SAMPLE_CONTENT: ContentSummary[] = [
  summary({
    slug: "state-machine-design",
    title: "State machine design",
    description: "Model workflows as finite states and transitions.",
    tags: ["architecture", "design-patterns"],
  }),
  summary({
    slug: "lazy-loading",
    title: "Lazy loading",
    description: "Defer work until it is needed to speed up pages.",
    tags: ["performance", "react"],
  }),
  summary({
    slug: "binary-trees",
    title: "Binary trees",
    description: "Traversals, balance and the state of the art in DSA.",
    tags: ["dsa"],
    format: "interactive",
  }),
  summary({
    slug: "heal-my-gut",
    title: "Heal my gut",
    description: "A gluten-free, low-starch eating plan.",
    category: "food-and-nutrition",
    format: "resource",
    tags: ["gluten-free", "low-starch"],
  }),
  summary({
    slug: "easter-trip-2026",
    kind: "itinerary",
    title: "Easter trip 2026",
    description: "A road trip itinerary through NSW.",
    category: "travel-and-plans",
    format: "interactive",
    tags: ["road-trip", "nsw"],
  }),
  summary({
    slug: "secret-draft",
    title: "Secret draft about state",
    description: "Not published yet.",
    draft: true,
  }),
];
