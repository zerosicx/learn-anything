// Usage: node build.mjs [direction ...]
// Writes index.html (landing) and chapter.html for each direction.
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const all = ["studio", "filament", "spotlight"];
const requested = process.argv.slice(2);
const directions = requested.length ? requested : all;

for (const direction of directions) {
  const template = await import(`./${direction}/template.mjs`);
  const dir = join(import.meta.dirname, direction);
  await writeFile(join(dir, "index.html"), template.landing());
  await writeFile(join(dir, "chapter.html"), template.chapterPage());
  console.log(`built ${direction}`);
}
