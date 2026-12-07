import type { CategorySlug, ContentFormat } from "@/content";

const CATEGORY_LABELS: Record<CategorySlug, string> = {
  "software-engineering": "Software Engineering",
  "food-and-nutrition": "Food & Nutrition",
  "travel-and-plans": "Travel & plans",
};

const FORMAT_LABELS: Record<ContentFormat, string> = {
  tutorial: "Tutorial",
  video: "Video",
  resource: "Resource",
  interactive: "Interactive",
};

const DATE_FORMAT = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function categoryLabel(category: CategorySlug): string {
  return CATEGORY_LABELS[category];
}

export function formatLabel(format: ContentFormat): string {
  return FORMAT_LABELS[format];
}

/** "2026-03-02" to "2 Mar 2026", independent of the build machine's zone. */
export function displayDate(isoDate: string): string {
  return DATE_FORMAT.format(new Date(`${isoDate}T00:00:00Z`));
}
