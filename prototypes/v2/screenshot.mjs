// Full-page screenshots of every direction, page, theme and size.
// Run: node prototypes/v2/screenshot.mjs <outDir> [direction...]
// Needs `playwright` resolvable and Chrome at CHROME_PATH (default /usr/local/bin/google-chrome).
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const [outDir, ...only] = process.argv.slice(2);
const directions = only.length
  ? only
  : ["red-pen", "lab-notebook", "indigo-ink"];
const pages = ["home", "browse", "chapter"];
const themes = ["light", "dark"];
const sizes = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 844 },
};

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/local/bin/google-chrome",
});
for (const direction of directions) {
  for (const [size, viewport] of Object.entries(sizes)) {
    for (const theme of themes) {
      const context = await browser.newContext({
        viewport,
        deviceScaleFactor: 1,
        colorScheme: theme,
        reducedMotion: "reduce",
      });
      const p = await context.newPage();
      for (const name of pages) {
        const url =
          pathToFileURL(join(root, direction, `${name}.html`)).href +
          `?theme=${theme}`;
        await p.goto(url);
        await p.evaluate(() => document.fonts.ready);
        // Show the visualiser mid-use: one push so the "new cell" state is visible.
        const push = p.locator("[data-viz-push]").first();
        if (await push.count()) {
          await p.fill("[data-viz-input]", "42");
          await push.click();
        }
        await p.evaluate(() => window.scrollTo(0, 0));
        await p.waitForTimeout(150);
        const file = join(outDir, `${direction}-${name}-${theme}-${size}.png`);
        await p.screenshot({ path: file, fullPage: true });
        console.log(file);
      }
      await context.close();
    }
  }
}
await browser.close();
