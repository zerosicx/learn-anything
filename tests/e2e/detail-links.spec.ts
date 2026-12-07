import { expect, test, type Page } from "@playwright/test";

const LISTINGS = [
  { path: "/", list: "Latest" },
  { path: "/browse/", list: "Results" },
];

/** Records every failed response, including the prefetches `next/link` fires. */
function trackFailures(page: Page): string[] {
  const failures: string[] = [];
  page.on("response", (response) => {
    if (response.status() >= 400) {
      failures.push(`${String(response.status())} ${response.url()}`);
    }
  });
  return failures;
}

for (const { path, list } of LISTINGS) {
  test(`${path} prefetches its detail links without a 404`, async ({
    page,
  }) => {
    const failures = trackFailures(page);
    await page.goto(path);
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    expect(failures).toEqual([]);
  });

  test(`every card in ${path} opens its detail page`, async ({ page }) => {
    const failures = trackFailures(page);
    await page.goto(path);
    const cards = page.getByRole("list", { name: list }).getByRole("link");
    const titles = await cards.allTextContents();
    expect(titles.length).toBeGreaterThan(0);

    for (const title of titles) {
      await page.goto(path);
      await page
        .getByRole("list", { name: list })
        .getByRole("link", { name: title, exact: true })
        .click();
      await expect(
        page.getByRole("heading", { level: 1, name: title }),
      ).toBeVisible();
    }
    expect(failures).toEqual([]);
  });
}
