import { describe, expect, it } from "vitest";

import { buildSearchIndex } from "@/lib/search/build-index";
import {
  createSearchClient,
  loadSearchClient,
} from "@/lib/search/search-client";

import { SAMPLE_CONTENT } from "./search-fixtures";

const client = createSearchClient(buildSearchIndex(SAMPLE_CONTENT));
const titles = (query: string, filters = {}) =>
  client.search(query, filters).map((result) => result.title);

describe("ranking", () => {
  it("finds a title match first", () => {
    expect(titles("lazy")[0]).toBe("Lazy loading");
  });

  it("ranks a title hit above a description-only hit", () => {
    const results = titles("state");
    expect(results[0]).toBe("State machine design");
    expect(results).toContain("Binary trees");
  });

  it("matches on prefix", () => {
    expect(titles("binar")).toEqual(["Binary trees"]);
  });

  it("tolerates a small typo", () => {
    expect(titles("machin design")[0]).toBe("State machine design");
  });

  it("matches tag labels", () => {
    expect(titles("road trip")[0]).toBe("Easter trip 2026");
  });

  it("never returns drafts", () => {
    expect(titles("secret")).toEqual([]);
  });

  it("returns nothing for gibberish", () => {
    expect(titles("zzzzqqq")).toEqual([]);
  });
});

describe("empty query", () => {
  it("lists everything alphabetically by title", () => {
    expect(titles("")).toEqual([
      "Binary trees",
      "Easter trip 2026",
      "Heal my gut",
      "Lazy loading",
      "State machine design",
    ]);
  });
});

describe("filters", () => {
  it("narrows by category", () => {
    expect(titles("", { category: "food-and-nutrition" })).toEqual([
      "Heal my gut",
    ]);
  });

  it("narrows by format", () => {
    expect(titles("", { format: "interactive" })).toEqual([
      "Binary trees",
      "Easter trip 2026",
    ]);
  });

  it("narrows by tag", () => {
    expect(titles("", { tag: "react" })).toEqual(["Lazy loading"]);
  });

  it("ANDs filters with the query", () => {
    expect(titles("state", { format: "interactive" })).toEqual([
      "Binary trees",
    ]);
  });
});

describe("loadSearchClient", () => {
  it("fetches the index under the base path", async () => {
    const urls: string[] = [];
    const fetcher = (url: string) => {
      urls.push(url);
      return Promise.resolve(
        new Response(buildSearchIndex(SAMPLE_CONTENT), { status: 200 }),
      );
    };
    const loaded = await loadSearchClient("/learn-anything", fetcher);
    expect(urls).toEqual(["/learn-anything/search-index.json"]);
    expect(loaded.search("lazy")).toHaveLength(1);
  });

  it("rejects when the index cannot be fetched", async () => {
    const fetcher = () => Promise.resolve(new Response("", { status: 404 }));
    await expect(loadSearchClient("", fetcher)).rejects.toThrow(/404/);
  });
});
