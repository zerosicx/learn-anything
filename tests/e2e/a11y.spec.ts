import fs from "node:fs";
import path from "node:path";

import { expect, test } from "@playwright/test";

import { axeViolations } from "./axe";
import { NOT_FOUND, ROUTES } from "./routes";

const DEVICES = {
  desktop: { viewport: { width: 1280, height: 900 } },
  mobile: {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  },
};

/** Entrance transitions would otherwise be caught mid-fade by the contrast check. */
test.use({ reducedMotion: "reduce" });

for (const [device, options] of Object.entries(DEVICES)) {
  for (const colorScheme of ["light", "dark"] as const) {
    test.describe(`${device} ${colorScheme}`, () => {
      test.use({ ...options, colorScheme });

      for (const route of ROUTES) {
        test(`${route.title} passes axe and fits the viewport`, async ({
          page,
        }) => {
          await page.goto(route.path);
          await expect(
            page.getByRole("heading", { level: 1, name: route.title }),
          ).toBeVisible();
          await expect(page.locator("html")).toHaveClass(
            colorScheme === "dark" ? /\bdark\b/ : /\blight\b/,
          );
          await page.waitForLoadState("networkidle");

          expect(await axeViolations(page)).toEqual([]);

          const overflow = await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          );
          expect(overflow).toBe(0);
        });
      }
    });
  }
}

function exportedPages(dir: string, prefix = ""): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory() || entry.name.startsWith("_")) return [];
    const relative = `${prefix}${entry.name}/`;
    const nested = exportedPages(path.join(dir, entry.name), relative);
    return fs.existsSync(path.join(dir, entry.name, "index.html"))
      ? [relative, ...nested]
      : nested;
  });
}

test("the route list covers every exported page", () => {
  const covered = ROUTES.map((route) =>
    route === NOT_FOUND ? "404/" : route.path,
  );
  expect(["./", ...exportedPages("out")].sort()).toEqual(covered.sort());
});
