// Usage: node probe.mjs <path> <width>x<height> <theme> <outPrefix> [scrollFractions]
// Loads a page from the local server, reports console errors and frame
// times, and saves viewport screenshots at each scroll fraction.
import { chromium } from "playwright";

const [path, size, theme = "light", out = "/tmp/probe", fractions = "0"] =
  process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const base = process.env.BASE ?? "http://127.0.0.1:4173/v3/";

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/local/bin/google-chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({
  viewport: { width, height },
  colorScheme: theme,
  reducedMotion: process.env.REDUCED ? "reduce" : "no-preference",
  deviceScaleFactor: 1,
});
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning")
    errors.push(`${m.type()}: ${m.text()}`);
});
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
await page.goto(
  base + path + (path.includes("?") ? "&" : "?") + `theme=${theme}`,
);
await page.waitForTimeout(2500);

const total = await page.evaluate(
  () => document.documentElement.scrollHeight - innerHeight,
);
for (const f of fractions.split(",").map(Number)) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(total * f));
  await page.mouse.move(width * 0.7, height * 0.45);
  await page.waitForTimeout(2200);
  const stats = await page.evaluate(() => ({
    avg: window.__frames?.averageMs?.toFixed(1),
    p95: window.__frames?.p95Ms?.toFixed(1),
    quality: window.__quality?.(),
    progress: window.__studio?.shown,
  }));
  console.log(`scroll ${f}: ${JSON.stringify(stats)}`);
  await page.screenshot({ path: `${out}-${f}.png` });
}
console.log(errors.length ? errors.join("\n") : "no console errors");
await browser.close();
