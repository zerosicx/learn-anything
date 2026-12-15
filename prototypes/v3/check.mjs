// Guards the two Project rules: one spacing scale and no em dashes.
// Run: node prototypes/v3/check.mjs
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const files = [];
for (const dir of ["shared", "studio", "filament", "spotlight", "."]) {
  for (const f of await readdir(join(root, dir))) {
    if (/\.(css|mjs|js|html|md)$/.test(f)) files.push(join(root, dir, f));
  }
}

const spacingProp =
  /^(padding|margin|gap|row-gap|column-gap|inset|top|left|right|bottom)(-[a-z-]+)?$/;
const token = String.raw`var\(--(s-(1|2|3|4|6|8|12|16)|gutter|header)\)`;
// Sums and whole-number multiples of tokens stay on the scale; halving a
// token only centres a line on a dot of that size. Viewport and
// percentage values place full-screen scenes and the scroll story.
const allowedToken = new RegExp(
  String.raw`^(0|auto|${token}|calc\(${token}( [+*] (${token}|\d+|-1)| \/ 2)*\)|-?\d+(\.\d+)?(svh|vh|%))$`,
);
const problems = [];

for (const file of files) {
  const text = await readFile(file, "utf8");
  if (text.includes("\u2014")) problems.push(`${file}: contains an em dash`);
  if (!file.endsWith(".css")) continue;
  for (const [, prop, value] of text.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)) {
    if (!spacingProp.test(prop)) continue;
    const parts = value
      .trim()
      .match(/calc\((?:[^()]|\([^()]*\))*\)|var\([^)]*\)|\S+/g);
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
