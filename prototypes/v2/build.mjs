// Generates <direction>/{home,browse,chapter}.html from the shared content.
// Run: node prototypes/v2/build.mjs
import { writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
export const directions = process.argv[2]
  ? process.argv.slice(2)
  : ["red-pen", "lab-notebook", "indigo-ink"];

for (const direction of directions) {
  const t = await import(join(root, direction, "template.mjs"));
  await writeFile(join(root, direction, "home.html"), t.home());
  await writeFile(join(root, direction, "browse.html"), t.browse());
  await writeFile(join(root, direction, "chapter.html"), t.chapterPage());
  console.log(`built ${direction}`);
}
