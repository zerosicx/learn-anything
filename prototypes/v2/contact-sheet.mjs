// Builds contact-sheet.png from the screenshots: one band per direction, top of each page.
// Run: node prototypes/v2/contact-sheet.mjs <screenshotDir>
import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dir = process.argv[2];
const directions = [
  {
    slug: "red-pen",
    name: "Red pen",
    line: "Editorial notes. Ink on white, one vermilion pen, margin notes.",
    swatches: ["#ffffff", "#151515", "#c4361b", "#161514", "#ff6b4a"],
  },
  {
    slug: "lab-notebook",
    name: "Lab notebook",
    line: "Engineer's notebook. Graph paper, square edges, highlighter yellow.",
    swatches: ["#f3f4ef", "#0f110e", "#ffe03d", "#0f110e", "#f2d438"],
  },
  {
    slug: "indigo-ink",
    name: "Indigo ink",
    line: "Indigo as ink and ground, marigold to press, tactile cards.",
    swatches: ["#ffffff", "#221f66", "#ffb224", "#15133a", "#f2f0ff"],
  },
];
const pages = ["home", "browse", "chapter"];
const src = (d, p, t, s) =>
  pathToFileURL(join(dir, `${d}-${p}-${t}-${s}.png`)).href;

const band = (d) => `<section class="band">
  <div class="meta"><h2>${d.name}</h2><p>${d.line}</p><div class="sw">${d.swatches.map((c) => `<span style="background:${c}"></span>`).join("")}</div></div>
  ${["light", "dark"]
    .map(
      (t) =>
        `<div class="row">${pages.map((p) => `<figure class="desk"><img src="${src(d.slug, p, t, "desktop")}"><figcaption>${p} · ${t}</figcaption></figure>`).join("")}${pages
          .map(
            (p) =>
              `<figure class="mob"><img src="${src(d.slug, p, t, "mobile")}"><figcaption>${p}</figcaption></figure>`,
          )
          .join("")}</div>`,
    )
    .join("")}
</section>`;

const html = `<!doctype html><meta charset="utf-8"><style>
body { margin: 0; padding: 48px; background: #e9e9e6; font: 16px/24px system-ui, sans-serif; color: #151515; width: 1904px; }
h1 { margin: 0 0 32px; font-size: 30px; line-height: 36px; }
.band { display: grid; grid-template-columns: 224px 1fr; column-gap: 32px; row-gap: 16px; padding: 32px 0; border-top: 2px solid #151515; }
.meta { grid-row: span 2; }
.meta h2 { margin: 0; font-size: 24px; line-height: 32px; }
.meta p { margin: 8px 0 16px; color: #555; }
.sw { display: flex; gap: 4px; }
.sw span { width: 32px; height: 32px; border: 1px solid #0003; }
.row { display: flex; gap: 16px; grid-column: 2; }
figure { margin: 0; }
img { display: block; object-fit: cover; object-position: top; border: 1px solid #0003; background: #fff; }
.desk img { width: 400px; height: 250px; }
.mob img { width: 116px; height: 250px; }
figcaption { font-size: 12px; line-height: 16px; color: #555; margin-top: 4px; }
</style><h1>Learn Anything, design direction v2: three prototypes</h1>${directions.map(band).join("")}`;

const htmlPath = join(dir, ".contact-sheet.html");
await writeFile(htmlPath, html);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/local/bin/google-chrome",
});
const page = await browser.newPage({ viewport: { width: 2000, height: 1000 } });
await page.goto(pathToFileURL(htmlPath).href);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: join(dir, "contact-sheet.png"), fullPage: true });
await browser.close();
console.log(join(dir, "contact-sheet.png"));
