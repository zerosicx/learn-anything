#!/usr/bin/env node
/*
  Writes the static search index to public/search-index.json so the static
  export serves it next to the pages (fetched at runtime under the base path).
  Runs through `tsx` to reuse the typed content layer; wired as `prebuild` and
  `predev`.

  Usage: tsx scripts/build-search-index.mjs
*/
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { getContentRepository } from "../src/content/index.ts";
import { buildSearchIndex } from "../src/lib/search/build-index.ts";
import { SEARCH_INDEX_FILE } from "../src/lib/search/search-options.ts";

const publicDir = path.join(process.cwd(), "public");
const content = await getContentRepository().list();

await mkdir(publicDir, { recursive: true });
await writeFile(
  path.join(publicDir, SEARCH_INDEX_FILE),
  buildSearchIndex(content),
);

console.log(`✓ Search index written (${content.length} items).`);
