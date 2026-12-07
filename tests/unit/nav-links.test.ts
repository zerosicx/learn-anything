import { describe, expect, it } from "vitest";

import { isCurrentSection } from "@/components/layout/NavLinks";

describe("isCurrentSection", () => {
  it("matches the section and its sub-pages", () => {
    expect(isCurrentSection("/browse/", "/browse/")).toBe(true);
    expect(isCurrentSection("/browse", "/browse/")).toBe(true);
    expect(isCurrentSection("/about/", "/browse/")).toBe(false);
  });

  it("is false when there is no pathname", () => {
    expect(isCurrentSection(null, "/browse/")).toBe(false);
  });
});
