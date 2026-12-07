import { describe, expect, it } from "vitest";

import {
  SEED_WORDS,
  buildTrie,
  collectWords,
  layoutTrie,
  normalizeWord,
  searchPrefix,
} from "@/widgets/dsa/trie-model";

describe("normalizeWord", () => {
  it("lowercases and strips non-letters", () => {
    expect(normalizeWord("Ca-R!2")).toBe("car");
    expect(normalizeWord("123")).toBe("");
  });
});

describe("buildTrie + collectWords", () => {
  it("stores every seed word, sorted", () => {
    const trie = buildTrie(SEED_WORDS);
    expect(collectWords(trie)).toEqual([
      "car",
      "card",
      "care",
      "cat",
      "do",
      "dog",
    ]);
  });
});

describe("searchPrefix", () => {
  it("returns the words under a matching prefix and the path", () => {
    const result = searchPrefix(buildTrie(SEED_WORDS), "car");
    expect(result.found).toBe(true);
    expect(result.matches).toEqual(["car", "card", "care"]);
    expect(result.path).toEqual(["c", "ca", "car"]);
  });

  it("reports a prefix that is not present", () => {
    const result = searchPrefix(buildTrie(SEED_WORDS), "xy");
    expect(result.found).toBe(false);
    expect(result.matches).toEqual([]);
  });

  it("finds a prefix with no complete word of its own", () => {
    const result = searchPrefix(buildTrie(SEED_WORDS), "ca");
    expect(result.found).toBe(true);
    expect(result.matches).toEqual(["car", "card", "care", "cat"]);
  });
});

describe("layoutTrie", () => {
  it("places the root at depth 0 and lays out one node per distinct prefix", () => {
    const trie = buildTrie(SEED_WORDS);
    const nodes = layoutTrie(trie);
    const root = nodes.find((n) => n.parentId === -1);
    expect(root?.depth).toBe(0);
    // root + distinct prefixes: c ca car card care cat d do dog
    expect(nodes).toHaveLength(10);
    expect(nodes.every((n) => Number.isFinite(n.x))).toBe(true);
  });
});
