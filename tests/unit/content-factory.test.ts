import path from "node:path";

import { describe, expect, it } from "vitest";

import { getContentRepository, validateContentTree } from "@/content";

describe("content factory + committed tree", () => {
  it("returns a memoised singleton", () => {
    expect(getContentRepository()).toBe(getContentRepository());
  });

  it("lists the committed seed content", async () => {
    const all = await getContentRepository().list();
    expect(all.length).toBeGreaterThan(0);
    expect(all.map((summary) => summary.slug)).toContain("work-style");
  });

  it("has no validation issues in the committed content tree", async () => {
    const issues = await validateContentTree(
      path.join(process.cwd(), "content"),
    );
    expect(issues).toEqual([]);
  });
});
