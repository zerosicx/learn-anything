// Saves key-frame screenshots named <direction>-<page>-<theme>-<size>.png.
// Run: node shots.mjs <outDir> [directions]
// Needs the prototypes server on 127.0.0.1:4173 (python3 -m http.server).
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://127.0.0.1:4173/v3/";
const [outDir, only] = process.argv.slice(2);
const sizes = {
  desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
  mobile: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
  },
};

// Scroll positions for the signature frame of each landing.
const stepY = (selector, index) =>
  `(() => { const r = document.querySelectorAll("${selector}")[${index}].getBoundingClientRect();
    return r.top + scrollY + r.height / 2 - innerHeight / 2; })()`;
const directions = {
  studio: {
    themes: { landing: ["light", "dark"], chapter: ["light", "dark"] },
    story: stepY(".step", 3),
  },
  filament: {
    themes: { landing: ["dark"], chapter: ["light", "dark"] },
    story: stepY(".step", 1),
  },
  spotlight: {
    themes: { landing: ["light", "dark"], chapter: ["light", "dark"] },
    story: `(() => { const t = document.querySelector(".theatre");
      const top = t.getBoundingClientRect().top + scrollY;
      return top + ((t.offsetHeight - innerHeight) * 4.4) / 6; })()`,
  },
};

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  executablePath: "/usr/local/bin/google-chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});

async function shoot(direction, file, theme, sizeName, scrollExpr) {
  const page = await browser.newPage({
    ...sizes[sizeName],
    colorScheme: theme,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${BASE}${direction}/${file}?theme=${theme}&quality=high`);
  await page.waitForTimeout(2500);
  if (scrollExpr) {
    const y = await page.evaluate(scrollExpr);
    await page.evaluate((top) => window.scrollTo(0, top), Math.round(y));
    await page.waitForTimeout(3500);
  }
  return { page, errors };
}

for (const [direction, config] of Object.entries(directions)) {
  if (only && !only.split(",").includes(direction)) continue;
  for (const sizeName of Object.keys(sizes)) {
    const jobs = [
      ...config.themes.landing.map((t) => ["landing", "index.html", t, null]),
      ...config.themes.landing.map((t) => [
        "story",
        "index.html",
        t,
        config.story,
      ]),
      ...config.themes.chapter.map((t) => ["chapter", "chapter.html", t, null]),
    ];
    for (const [name, file, theme, scrollExpr] of jobs) {
      const { page, errors } = await shoot(
        direction,
        file,
        theme,
        sizeName,
        scrollExpr,
      );
      const out = join(outDir, `${direction}-${name}-${theme}-${sizeName}.png`);
      await page.screenshot({ path: out });
      await page.close();
      console.log(out, errors.filter((e) => !/GL Driver/.test(e)).join(" | "));
    }
  }
}
await browser.close();
