import { describe, expect, it } from "vitest";

import { buildSearchIndex, toSearchDocuments } from "@/lib/search/build-index";

import { SAMPLE_CONTENT, summary } from "./search-fixtures";

describe("toSearchDocuments", () => {
  it("excludes drafts", () => {
    const ids = toSearchDocuments(SAMPLE_CONTENT).map((doc) => doc.id);
    expect(ids).not.toContain("software-engineering/secret-draft");
    expect(ids).toHaveLength(5);
  });

  it("sorts by id so output does not depend on input order", () => {
    const forward = toSearchDocuments(SAMPLE_CONTENT);
    const reversed = toSearchDocuments([...SAMPLE_CONTENT].reverse());
    expect(reversed).toEqual(forward);
    const ids = forward.map((doc) => doc.id);
    expect(ids).toEqual([...ids].sort());
  });

  it("resolves tag slugs to registry labels for searching", () => {
    const [doc] = toSearchDocuments([
      summary({ slug: "trip", tags: ["road-trip"] }),
    ]);
    expect(doc?.tagLabels).toEqual(["Road trip"]);
    expect(doc?.tags).toEqual(["road-trip"]);
  });

  it("builds a base-path-free href from category and slug", () => {
    const [doc] = toSearchDocuments([summary({ slug: "lazy-loading" })]);
    expect(doc?.href).toBe("/software-engineering/lazy-loading/");
  });
});

describe("buildSearchIndex", () => {
  it("is deterministic for the same content", () => {
    expect(buildSearchIndex(SAMPLE_CONTENT)).toBe(
      buildSearchIndex([...SAMPLE_CONTENT].reverse()),
    );
  });

  it("serialises to valid JSON", () => {
    expect(() => {
      JSON.parse(buildSearchIndex(SAMPLE_CONTENT));
    }).not.toThrow();
  });
});
