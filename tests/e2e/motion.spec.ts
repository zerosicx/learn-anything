import { expect, test, type Page } from "@playwright/test";

const PAGES = [
  "./",
  "browse/",
  "about/",
  "food-and-nutrition/heal-my-gut/",
  "software-engineering/dsa/",
  "software-engineering/dsa/01-arrays-and-hashing/",
  "software-engineering/work-style/",
  "travel-and-plans/easter-trip-2026/",
];

/** The easings in docs/polish-research.md: ease-out, ease-in-out and drawer. */
const HOUSE_EASINGS = [
  "cubic-bezier(0.23, 1, 0.32, 1)",
  "cubic-bezier(0.77, 0, 0.175, 1)",
  "cubic-bezier(0.32, 0.72, 0, 1)",
];

interface Transition {
  element: string;
  property: string;
  duration: string;
  easing: string;
}

/** Every element that declares a transition, with its computed timing. */
function transitions(page: Page): Promise<Transition[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("*")).flatMap((element) => {
      const style = getComputedStyle(element);
      if (style.transitionProperty === "none") return [];
      if (style.transitionDuration.split(", ").every((d) => d === "0s")) {
        return [];
      }
      return [
        {
          element: `${element.tagName.toLowerCase()}.${element.classList.value}`,
          property: style.transitionProperty,
          duration: style.transitionDuration,
          easing: style.transitionTimingFunction,
        },
      ];
    }),
  );
}

function splitEasings(easing: string): string[] {
  return easing.match(/cubic-bezier\([^)]*\)|[a-z-]+/g) ?? [];
}

for (const path of PAGES) {
  test(`${path} transitions use the house easings and never "all"`, async ({
    page,
  }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const found = await transitions(page);
    expect(found.length).toBeGreaterThan(0);
    const offenders = found.filter(
      ({ property, easing }) =>
        property.split(", ").includes("all") ||
        splitEasings(easing).some((part) => !HOUSE_EASINGS.includes(part)),
    );
    expect(offenders).toEqual([]);
  });

  test(`${path} drops transitions under reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const slow = (await transitions(page)).filter(({ duration }) =>
      duration.split(", ").some((d) => parseFloat(d) > 0.001),
    );
    expect(slow).toEqual([]);
  });
}
