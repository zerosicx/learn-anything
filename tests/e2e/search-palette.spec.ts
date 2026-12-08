import { expect, test, type Page } from "@playwright/test";

import { axeViolations } from "./axe";

const SHOTS = process.env.SEARCH_SHOTS;
const PAGE = "./";

async function shot(page: Page, name: string): Promise<void> {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

const header = (page: Page) => page.getByRole("banner");

test.describe("search palette", () => {
  test("opens from the header button and finds content", async ({ page }) => {
    await page.goto(PAGE);
    await header(page).getByRole("button", { name: "Search" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await shot(page, "01-open-empty-query-light");
    await page.getByPlaceholder(/search articles/i).fill("work");
    await expect(
      page.getByRole("option", { name: /work-style/i }),
    ).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);
    await shot(page, "02-query-results-light");
  });

  test("opens with Ctrl+K, closes with Escape, and navigates", async ({
    page,
  }) => {
    await page.goto(PAGE);
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await page.keyboard.press("Control+k");
    await page.getByPlaceholder(/search articles/i).fill("heal");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/food-and-nutrition\/heal-my-gut/);
  });

  test("filters by category chip", async ({ page }) => {
    await page.goto(PAGE);
    await page.keyboard.press("Control+k");
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Travel & plans" })
      .click();
    await expect(page.getByRole("option")).toHaveCount(1);
    await shot(page, "03-category-chip-light");
  });

  test("shows the empty state", async ({ page }) => {
    await page.goto(PAGE);
    await page.keyboard.press("Control+k");
    await page.getByPlaceholder(/search articles/i).fill("zzzzqqq");
    await expect(page.getByText("No results found.")).toBeVisible();
    await shot(page, "04-empty-state-light");
  });

  test("shows the error state when the index is unavailable", async ({
    page,
  }) => {
    await page.route("**/search-index.json", (route) => route.abort());
    await page.goto(PAGE);
    await page.keyboard.press("Control+k");
    await expect(page.getByText(/couldn.t load search/i)).toBeVisible();
    await shot(page, "05-error-state-light");
  });

  test("renders in dark mode", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(PAGE);
    await page.keyboard.press("Control+k");
    await page.getByPlaceholder(/search articles/i).fill("road");
    await expect(page.getByRole("option").first()).toBeVisible();
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(await axeViolations(page)).toEqual([]);
    await shot(page, "06-results-dark");
  });
});
