import { expect, test } from "@playwright/test";

/*
  Smoke placeholder. The real end-to-end flows (nav, browse filter, search,
  widget interaction, quiz) are authored in wp12 against a static-export
  preview server.
*/
test("home page renders the hero heading", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: /explained from first principles/i,
    }),
  ).toBeVisible();
});
