#!/usr/bin/env node
/*
  Content validation gate (plan §10.2).

  Runs the real Zod validation from the content layer (src/content) over the
  whole `content/` tree and fails the build on the first malformed item, unknown
  category/format, bad slug, or bad date. Executed through `tsx` so this plain
  CLI shell can import the TypeScript schema directly.

  Usage: tsx scripts/validate-content.mjs [rootDir]
*/
import path from "node:path";

import {
  getContentRepository,
  validateContentTree,
} from "../src/content/index.ts";
import { findUnknownTags } from "../src/lib/taxonomy.ts";

const positional = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
const root = positional ? path.resolve(positional) : process.cwd();
const contentDir = path.join(root, "content");

const issues = await validateContentTree(contentDir);

if (issues.length === 0) {
  const unknownTags = findUnknownTags(await getContentRepository().list());
  for (const { category, slug, tag } of unknownTags) {
    issues.push({
      file: `${category}/${slug}`,
      message: `unknown tag "${tag}" (add it to content/_meta/taxonomy.json)`,
    });
  }
}

if (issues.length > 0) {
  console.error(`✗ Content validation failed (${issues.length} issue(s)):`);
  for (const issue of issues) {
    console.error(`  - ${issue.file}: ${issue.message}`);
  }
  process.exit(1);
}

console.log("✓ Content validation passed.");
