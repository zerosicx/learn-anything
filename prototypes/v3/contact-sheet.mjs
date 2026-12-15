// Builds contact-sheet.png from the key frames: one band per direction.
// Run: node contact-sheet.mjs <screenshotDir>
import { chromium } from "playwright";
import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dir = process.argv[2];
const directions = [
  {
    slug: "studio",
    name: "Studio",
    line: "Porcelain blocks under studio light rebuild themselves into an array, a hash map, a tree and the chapter grid as you scroll.",
    swatches: ["#f4f5f7", "#15171b", "#ff5a1f", "#f2f1ee"],
  },
  {
    slug: "filament",
    name: "Filament",
    line: "The roadmap as a constellation. Breadth-first search runs live across it: scroll to scrub, click a star to search from it.",
    swatches: ["#0b0a09", "#f3ece2", "#ffb45e", "#16130f"],
  },
  {
    slug: "spotlight",
    name: "Spotlight",
    line: "A pinned theatre where scrolling performs a binary search on a tilted table of cards. CSS only, no WebGL.",
    swatches: ["#eef0f4", "#0d1015", "#1f4fff", "#ffffff"],
  },
];
const order = ["landing", "story", "chapter"];
const files = (await readdir(dir)).filter(
  (f) => f.endsWith(".png") && f !== "contact-sheet.png",
);

function shots(slug, size) {
  return files
    .filter((f) => f.startsWith(`${slug}-`) && f.endsWith(`-${size}.png`))
    .map((f) => {
      const [, page, theme] = f.replace(".png", "").split("-");
      return { f, page, theme };
    })
    .sort(
      (a, b) =>
        order.indexOf(a.page) - order.indexOf(b.page) ||
        a.theme.localeCompare(b.theme),
    );
}

const figure = (s, kind) =>
  `<figure class="${kind}"><img src="${pathToFileURL(join(dir, s.f)).href}"><figcaption>${s.page} · ${s.theme}</figcaption></figure>`;

const band = (d) => `<section class="band">
  <div class="meta"><h2>${d.name}</h2><p>${d.line}</p><p class="video">Video: ${d.slug}-landing.webm</p><div class="sw">${d.swatches.map((c) => `<span style="background:${c}"></span>`).join("")}</div></div>
  <div class="row">${shots(d.slug, "desktop")
    .map((s) => figure(s, "desk"))
    .join("")}</div>
  <div class="row">${shots(d.slug, "mobile")
    .map((s) => figure(s, "mob"))
    .join("")}</div>
</section>`;

const html = `<!doctype html><meta charset="utf-8"><style>
body { margin: 0; padding: 48px; background: #e9e9e6; font: 16px/24px system-ui, sans-serif; color: #151515; width: 2160px; }
h1 { margin: 0 0 32px; font-size: 32px; line-height: 40px; }
.band { display: grid; grid-template-columns: 256px 1fr; column-gap: 32px; row-gap: 16px; padding: 32px 0; border-top: 2px solid #151515; }
.meta { grid-row: span 2; }
.meta h2 { margin: 0; font-size: 24px; line-height: 32px; }
.meta p { margin: 8px 0 16px; color: #555; }
.meta .video { font-family: ui-monospace, monospace; font-size: 12px; }
.sw { display: flex; gap: 4px; }
.sw span { width: 32px; height: 32px; border: 1px solid #0003; }
.row { display: flex; gap: 16px; grid-column: 2; }
figure { margin: 0; }
img { display: block; object-fit: cover; object-position: top; border: 1px solid #0003; background: #fff; }
.desk img { width: 288px; height: 180px; }
.mob img { width: 144px; height: 312px; }
figcaption { font-size: 12px; line-height: 16px; color: #555; margin-top: 4px; }
</style><h1>Learn Anything, design direction v3: three motion prototypes</h1>${directions.map(band).join("")}`;

const htmlPath = join(dir, ".contact-sheet.html");
await writeFile(htmlPath, html);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/local/bin/google-chrome",
});
const page = await browser.newPage({ viewport: { width: 2256, height: 1000 } });
await page.goto(pathToFileURL(htmlPath).href);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: join(dir, "contact-sheet.png"), fullPage: true });
await browser.close();
console.log(join(dir, "contact-sheet.png"));
