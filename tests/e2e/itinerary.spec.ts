import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("jumping to a stop leaves its card clear of the sticky jump bar", async ({
  page,
}) => {
  await page.goto("/travel-and-plans/easter-trip-2026/");
  const nav = page.getByRole("navigation", { name: "Jump to stop" });
  const stops = page.getByRole("list", { name: "Stops" }).locator("> li");

  for (const [index, name] of [
    "West Head",
    "Painter's Rock",
    "Bellyfish",
  ].entries()) {
    await nav.getByRole("button", { name }).click();
    await expect(nav.getByRole("button", { name })).toHaveAttribute(
      "aria-current",
      "location",
    );
    const navBox = await nav.boundingBox();
    const cardBox = await stops
      .nth(index + 1)
      .locator("article")
      .boundingBox();
    expect(navBox).not.toBeNull();
    expect(cardBox).not.toBeNull();
    expect(cardBox?.y ?? 0).toBeGreaterThanOrEqual(
      (navBox?.y ?? 0) + (navBox?.height ?? 0),
    );
  }
});
