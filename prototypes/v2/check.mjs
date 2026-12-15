// Guards the two Project rules: one spacing scale and no em dashes.
// Run: node prototypes/v2/check.mjs
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const files = [];
for (const dir of ["shared", "red-pen", "lab-notebook", "indigo-ink", "."]) {
  for (const f of await readdir(join(root, dir))) {
    if (/\.(css|mjs|js|html|md)$/.test(f)) files.push(join(root, dir, f));
  }
}

const spacingProp =
  /^(padding|margin|gap|row-gap|column-gap|inset|top|left|right|bottom)(-[a-z-]+)?$/;
// --gutter is itself 16 or 32px. Percentages only position annotations over a figure.
const allowedToken =
  /^(0|auto|var\(--gutter\)|var\(--s-(1|2|3|4|6|8|12|16)\)|calc\(var\(--s-(1|2|3|4|6|8|12|16)\) \* -1\)|\d+%)$/;
const problems = [];

for (const file of files) {
  const text = await readFile(file, "utf8");
  if (text.includes("\u2014")) problems.push(`${file}: contains an em dash`);
  if (!file.endsWith(".css")) continue;
  for (const [, prop, value] of text.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)) {
    if (!spacingProp.test(prop)) continue;
    const parts = value
      .trim()
      .match(/calc\(var\([^)]*\) \* -1\)|var\([^)]*\)|\S+/g);
    for (const part of parts) {
      if (!allowedToken.test(part))
        problems.push(
          `${file}: ${prop}: ${value.trim()} (${part} is off the scale)`,
        );
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`checked ${files.length} files: spacing on scale, no em dashes`);
