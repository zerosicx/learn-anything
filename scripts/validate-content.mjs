#!/usr/bin/env node
/*
  Content validation gate (plan §10.2).

  Bootstrap implementation: the full Zod schema + discriminated-union validation
  lands with the content layer in wp2 and will replace the body of this script.
  For now it fails the build on malformed JSON in the content tree, and is a
  no-op (passing) when no content tree exists yet.

  Usage: node scripts/validate-content.mjs [rootDir]
*/
import fs from "node:fs";
import path from "node:path";

const positional = process.argv.slice(2).find((a) => !a.startsWith("--"));
const root = positional ? path.resolve(positional) : process.cwd();
const contentDir = path.join(root, "content");

if (!fs.existsSync(contentDir)) {
  console.log(
    "✓ Content validation skipped: no content/ tree yet (added in wp2).",
  );
  process.exit(0);
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const TEXT_EXT = new Set([".md", ".mdx", ".json", ".yaml", ".yml"]);
const EM_DASH = "\u2014";

const errors = [];
for (const file of walk(contentDir)) {
  const ext = path.extname(file);
  if (!TEXT_EXT.has(ext)) continue;
  const relPath = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8");

  if (ext === ".json") {
    try {
      JSON.parse(text);
    } catch (error) {
      errors.push(`${relPath}: invalid JSON: ${String(error)}`);
    }
  }

  if (text.includes(EM_DASH)) {
    errors.push(
      `${relPath}: em dash (U+2014) is banned; use a hyphen, comma, colon, or rewrite the sentence.`,
    );
  }
  if (text.includes("&mdash;")) {
    errors.push(
      `${relPath}: "&mdash;" entity is banned (it renders an em dash); use a hyphen, comma, colon, or rewrite.`,
    );
  }
}

if (errors.length > 0) {
  console.error(`✗ Content validation failed (${errors.length} issue(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log("✓ Content validation passed (JSON parse).");
