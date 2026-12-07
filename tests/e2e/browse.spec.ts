import { expect, test, type Page } from "@playwright/test";

const results = (page: Page) =>
  page.getByRole("list", { name: "Results" }).getByRole("listitem");

test("filters by topic, format and tag through the URL", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/browse/");
  const filters = page.getByRole("region", { name: "Filters" });
  const total = await results(page).count();
  expect(total).toBeGreaterThan(1);

  await filters.getByRole("link", { name: /Food & Nutrition/ }).click();
  await expect(page).toHaveURL(/\?category=food-and-nutrition$/);
  await expect(results(page)).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Heal my gut" })).toBeVisible();

  await filters.getByRole("link", { name: /Gluten-Free/ }).click();
  await expect(page).toHaveURL(
    /\?category=food-and-nutrition&tag=gluten-free$/,
  );
  await expect(results(page)).toHaveCount(1);

  await filters.getByRole("link", { name: /^Everything/ }).click();
  await expect(page).toHaveURL(/\/browse\/\?tag=gluten-free$/);

  await filters.getByRole("link", { name: /Gluten-Free/ }).click();
  await expect(page).toHaveURL(/\/browse\/$/);
  await expect(results(page)).toHaveCount(total);
});

test("a deep link applies its filters on load", async ({ page }) => {
  await page.goto("/browse/?category=travel-and-plans");
  await expect(results(page)).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Easter road trip: Good Friday" }),
  ).toBeVisible();
});

test("shows the empty state and clears it", async ({ page }) => {
  await page.goto("/browse/?category=food-and-nutrition&format=video");
  await expect(page.getByText("Nothing matches these filters.")).toBeVisible();
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/browse\/$/);
  await expect(results(page).first()).toBeVisible();
});

test("filters collapse behind a toggle on small screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/browse/");
  const filters = page.getByRole("region", { name: "Filters" });
  await expect(filters).toBeHidden();
  await page.getByRole("button", { name: /filters/i }).click();
  await expect(filters).toBeVisible();
});
