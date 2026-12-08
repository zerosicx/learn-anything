import { expect, test } from "@playwright/test";

test("home leads with the hero and links into browse", async ({ page }) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /explained until they click/i,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Browse everything" }).click();
  await expect(page).toHaveURL(/\/browse\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Browse" }),
  ).toBeVisible();
});

test("the hero array demo is live and links to its lesson", async ({
  page,
}) => {
  await page.goto("./");
  const demo = page.getByRole("region", { name: "How does an array grow?" });
  await expect(demo.getByText(/^Length 5/)).toBeVisible();
  await demo.getByRole("button", { name: "Push" }).click();
  await expect(demo.getByText(/^Length 6/)).toBeVisible();
  await demo.getByRole("link", { name: "Full lesson" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Arrays & Hashing" }),
  ).toBeVisible();
});

test("header nav reaches about and marks it current", async ({ page }) => {
  await page.goto("./");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await nav.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("theme toggle switches to dark mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});
