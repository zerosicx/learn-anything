// Records a walkthrough video of one landing with a visible cursor.
// Run: node record.mjs <studio|filament|spotlight> <outDir>
// Needs the prototypes server on 127.0.0.1:4173 (python3 -m http.server).
import { chromium } from "playwright";
import { mkdir, rm, copyFile } from "node:fs/promises";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://127.0.0.1:4173/v3/";
const [direction, outDir] = process.argv.slice(2);
const size = { width: 1280, height: 800 };
const scratch = `/tmp/rec-${direction}`;

const cursorScript = () => {
  addEventListener("DOMContentLoaded", () => {
    const dot = document.createElement("div");
    dot.style.cssText =
      "position:fixed;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;" +
      "background:rgba(255,255,255,.35);border:2px solid #111;box-shadow:0 0 0 2px rgba(255,255,255,.8);" +
      "pointer-events:none;z-index:2147483647;transition:transform .12s;transform:translate(-40px,-40px)";
    document.documentElement.append(dot);
    const saved = JSON.parse(
      sessionStorage.getItem("rec-cursor") ?? "[640,400]",
    );
    let x = saved[0];
    let y = saved[1];
    let scale = 1;
    const place = () =>
      (dot.style.transform = `translate(${x}px,${y}px) scale(${scale})`);
    place();
    addEventListener(
      "mousemove",
      (e) => {
        x = e.clientX;
        y = e.clientY;
        sessionStorage.setItem("rec-cursor", JSON.stringify([x, y]));
        place();
      },
      true,
    );
    addEventListener("mousedown", () => ((scale = 0.7), place()), true);
    addEventListener("mouseup", () => ((scale = 1), place()), true);
  });
};

const wait = (page, ms) => page.waitForTimeout(ms);
let mouse = { x: size.width / 2, y: size.height / 2 };

async function moveTo(page, x, y, ms = 600) {
  const steps = Math.max(2, Math.round(ms / 16));
  await page.mouse.move(x, y, { steps });
  mouse = { x, y };
}

async function hoverEl(page, locator, ms = 600) {
  const box = await locator.boundingBox();
  await moveTo(page, box.x + box.width / 2, box.y + box.height / 2, ms);
}

async function clickEl(page, locator) {
  await hoverEl(page, locator);
  await wait(page, 250);
  await page.mouse.down();
  await wait(page, 90);
  await page.mouse.up();
}

// Wheel in small notches so Lenis eases between them like a trackpad.
async function scrollBy(page, dy, ms) {
  const notches = Math.max(1, Math.round(ms / 50));
  for (let i = 0; i < notches; i++) {
    await page.mouse.wheel(0, dy / notches);
    await wait(page, 50);
  }
}

async function scrollToY(page, y, ms) {
  const now = await page.evaluate(() => scrollY);
  await scrollBy(page, y - now, ms);
  await wait(page, 700);
}

const top = (page, sel, i = 0) =>
  page.evaluate(
    ([s, n]) =>
      document.querySelectorAll(s)[n].getBoundingClientRect().top + scrollY,
    [sel, i],
  );

// Node screen positions come from the labels, which track the 3D nodes.
const nodeAt = (page, id) =>
  page.evaluate((nodeId) => {
    const el = document.querySelector(`[data-label="${nodeId}"]`);
    const m = el.style.transform.match(/translate3d\(([-\d.]+)px, ([-\d.]+)px/);
    return { x: +m[1], y: +m[2] };
  }, id);

const scripts = {
  async studio(page) {
    await page.goto(`${BASE}studio/index.html?quality=high`);
    await wait(page, 2200);
    await moveTo(page, 820, 360, 700);
    await moveTo(page, 940, 420, 700);
    for (let i = 0; i < 4; i++) {
      const stepTop = await top(page, ".step", i);
      await scrollToY(page, stepTop + size.height * 0.35, 2000);
      await moveTo(page, 760 + i * 40, 420 - i * 20, 600);
      await wait(page, 900);
    }
    for (const [x, y] of [
      [760, 330],
      [860, 380],
      [960, 440],
      [1060, 500],
    ]) {
      await moveTo(page, x, y, 500);
      await wait(page, 500);
    }
    await clickEl(page, page.locator("[data-theme-toggle]"));
    await wait(page, 1000);
    for (const [x, y] of [
      [940, 275],
      [885, 345],
      [830, 420],
    ]) {
      await moveTo(page, x, y, 500);
      await wait(page, 600);
    }
    await clickEl(page, page.locator("[data-theme-toggle]"));
    await wait(page, 700);
    await scrollToY(page, (await top(page, ".after")) - 64, 2000);
    await hoverEl(page, page.locator(".after .card").first());
    await wait(page, 500);
    await hoverEl(page, page.locator(".after .card").nth(1));
    await wait(page, 900);
  },

  async filament(page) {
    await page.goto(`${BASE}filament/index.html`);
    await wait(page, 3500);
    const graphs = await nodeAt(page, "graphs");
    await moveTo(page, graphs.x, graphs.y, 900);
    await wait(page, 600);
    await page.mouse.down();
    await moveTo(page, graphs.x - 110, graphs.y + 20, 1200);
    await page.mouse.up();
    await wait(page, 900);
    const trees = await nodeAt(page, "trees");
    await moveTo(page, trees.x, trees.y, 800);
    await wait(page, 400);
    await page.mouse.down();
    await wait(page, 80);
    await page.mouse.up();
    await wait(page, 3800);
    for (let i = 0; i < 3; i++) {
      const stepTop = await top(page, ".step", i);
      await scrollToY(
        page,
        stepTop + size.height * 0.35,
        i === 1 ? 4200 : 2600,
      );
      await moveTo(page, 820 + i * 30, 380, 700);
      await wait(page, 1500);
    }
    const arrays = await nodeAt(page, "arrays");
    await moveTo(page, arrays.x, arrays.y, 700);
    await wait(page, 1200);
    await scrollToY(page, (await top(page, ".after")) - 64, 2000);
    await hoverEl(page, page.locator(".after .card").first());
    await wait(page, 1200);
  },

  async spotlight(page) {
    await page.goto(`${BASE}spotlight/index.html`);
    await wait(page, 2000);
    await hoverEl(page, page.locator(".hero .btn").first(), 900);
    await wait(page, 700);
    const theatreTop = await top(page, ".theatre");
    const theatreHeight = await page.evaluate(
      () => document.querySelector(".theatre").offsetHeight - innerHeight,
    );
    await scrollToY(page, theatreTop, 2000);
    await moveTo(page, 640, 520, 700);
    await moveTo(page, 820, 470, 900);
    for (let step = 1; step <= 5; step++) {
      await scrollToY(
        page,
        theatreTop + (theatreHeight * (step + 0.4)) / 6,
        1800,
      );
      await moveTo(page, 560 + step * 50, 470 - step * 10, 600);
      await wait(page, 1300);
    }
    await clickEl(page, page.locator(".series-card"));
    await page.waitForURL(/chapter\.html/);
    await wait(page, 1800);
    await scrollToY(page, (await top(page, "[data-viz-push]")) - 120, 2000);
    const push = page.locator("[data-viz-push]");
    for (let i = 0; i < 3; i++) {
      await clickEl(page, push);
      await wait(page, 700);
    }
    await wait(page, 800);
  },
};

await rm(scratch, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  executablePath: "/usr/local/bin/google-chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const context = await browser.newContext({
  viewport: size,
  recordVideo: { dir: scratch, size },
});
await context.addInitScript(cursorScript);
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await scripts[direction](page);
const frames = await page
  .evaluate(() => ({
    avg: window.__frames?.averageMs,
    p95: window.__frames?.p95Ms,
  }))
  .catch(() => null);
const video = page.video();
await context.close();
await browser.close();
const out = join(outDir, `${direction}-landing.webm`);
await copyFile(await video.path(), out);
console.log(
  JSON.stringify({
    out,
    frames,
    errors: errors.filter((e) => !/GL Driver/.test(e)),
  }),
);
