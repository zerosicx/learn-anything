import { describe, expect, it } from "vitest";

import {
  browseHref,
  parseBrowseFilters,
} from "@/components/browse/browse-filters";

const params = (query: string) => new URLSearchParams(query);

describe("parseBrowseFilters", () => {
  it("reads known category, format and tag values", () => {
    expect(
      parseBrowseFilters(
        params("category=food-and-nutrition&format=resource&tag=gluten-free"),
      ),
    ).toEqual({
      category: "food-and-nutrition",
      format: "resource",
      tag: "gluten-free",
    });
  });

  it("returns no filters for an empty query", () => {
    expect(parseBrowseFilters(params(""))).toEqual({});
  });

  it("returns no filters when there are no search params", () => {
    expect(parseBrowseFilters(null)).toEqual({});
  });

  it("drops values that are not in the taxonomy", () => {
    expect(
      parseBrowseFilters(params("category=games&format=podcast&tag=nope")),
    ).toEqual({});
  });
});

describe("browseHref", () => {
  it("sets a facet while keeping the others", () => {
    expect(
      browseHref({ format: "video" }, "category", "travel-and-plans"),
    ).toBe("/browse/?category=travel-and-plans&format=video");
  });

  it("toggles a facet off when it is already selected", () => {
    expect(
      browseHref({ category: "travel-and-plans", tag: "nsw" }, "tag", "nsw"),
    ).toBe("/browse/?category=travel-and-plans");
  });

  it("clears a facet when the value is undefined", () => {
    expect(browseHref({ category: "travel-and-plans" }, "category")).toBe(
      "/browse/",
    );
  });

  it("writes facets in a stable order", () => {
    expect(
      browseHref(
        { tag: "nsw", format: "resource" },
        "category",
        "travel-and-plans",
      ),
    ).toBe("/browse/?category=travel-and-plans&format=resource&tag=nsw");
  });
});
