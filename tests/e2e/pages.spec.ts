import { expect, test, type Page } from "@playwright/test";

import { axeViolations } from "./axe";
import { NOT_FOUND } from "./routes";

const heading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name });

test.use({ reducedMotion: "reduce" });

test("about introduces Hannah and links into browse", async ({ page }) => {
  await page.goto("about/");
  await expect(heading(page, "Hi, I’m Hannah.")).toBeVisible();
  await expect(
    page.getByRole("list", { name: "Content by format" }).getByRole("listitem"),
  ).toHaveCount(4);
  await page.getByRole("link", { name: "Start browsing" }).click();
  await expect(page).toHaveURL(/\/browse\/$/);
  await expect(heading(page, "Browse")).toBeVisible();
});

test("an article jumps to a section from its table of contents", async ({
  page,
}) => {
  await page.goto("food-and-nutrition/heal-my-gut/");
  await expect(heading(page, "Heal my gut")).toBeVisible();
  const toc = page.getByRole("navigation", { name: "On this page" });
  const first = toc.getByRole("link").first();
  const target = await first.getAttribute("href");
  await first.click();
  await expect(page).toHaveURL(new RegExp(`${String(target)}$`));
  await expect(page.locator(String(target))).toBeInViewport();
});

test("the series hub lists every chapter and opens one", async ({ page }) => {
  await page.goto("software-engineering/dsa/");
  await expect(
    heading(page, "Data Structures & Algorithms in TypeScript"),
  ).toBeVisible();
  const chapters = page.getByRole("main").locator("section ol > li > a");
  await expect(chapters).toHaveCount(16);
  await chapters.filter({ hasText: "Stacks" }).click();
  await expect(page).toHaveURL(/\/dsa\/03-stacks\/$/);
  await expect(heading(page, "Stacks")).toBeVisible();
});

test("chapters link to their neighbours", async ({ page }) => {
  await page.goto("software-engineering/dsa/02-two-pointers/");
  const nav = page.getByRole("navigation", { name: "Chapters" });
  await nav.getByRole("link", { name: /Previous chapter/ }).click();
  await expect(heading(page, "Arrays & Hashing")).toBeVisible();
  await expect(nav.getByRole("link", { name: /Previous chapter/ })).toHaveCount(
    0,
  );
  await nav.getByRole("link", { name: /Next chapter/ }).click();
  await expect(heading(page, "Two Pointers")).toBeVisible();

  await page.goto("software-engineering/dsa/16-bit-manipulation/");
  await expect(nav.getByRole("link", { name: /Next chapter/ })).toHaveCount(0);
});

test("the quiz runs from intro to a saved result", async ({ page }) => {
  await page.goto("software-engineering/work-style/");
  const quiz = page.getByRole("region", { name: "Work-style assessment" });
  await quiz.getByRole("button", { name: "Begin assessment" }).click();

  for (let question = 1; question <= 6; question += 1) {
    await expect(
      quiz.getByText(`Question ${String(question)} of 6`),
    ).toBeVisible();
    await quiz.getByRole("group").locator("label").first().click();
    if (question === 1) expect(await axeViolations(page)).toEqual([]);
    await quiz
      .getByRole("button", { name: question === 6 ? "See results" : "Next" })
      .click();
  }

  await expect(
    quiz.getByRole("heading", { name: "The Organizer" }),
  ).toBeVisible();
  expect(await axeViolations(page)).toEqual([]);

  await page.reload();
  await expect(
    quiz.getByRole("heading", { name: "The Organizer" }),
  ).toBeVisible();
  await quiz.getByRole("button", { name: "Retake assessment" }).click();
  await expect(quiz.getByText("Question 1 of 6")).toBeVisible();
});

test("unknown paths get the not-found page with a way home", async ({
  page,
}) => {
  const response = await page.goto(NOT_FOUND.path);
  expect(response?.status()).toBe(404);
  await expect(heading(page, NOT_FOUND.title)).toBeVisible();
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(
    heading(page, "Tricky ideas, explained until they click."),
  ).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  test("the header keeps nav, search and theme within reach", async ({
    page,
  }) => {
    await page.goto("./");
    const header = page.getByRole("banner");
    await header
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "Browse" })
      .tap();
    await expect(heading(page, "Browse")).toBeVisible();

    await header.getByRole("button", { name: "Search" }).tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByPlaceholder(/search articles/i).fill("algorithms");
    await expect(page.getByRole("option").first()).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);
    await page.keyboard.press("Escape");

    await header.getByRole("button", { name: "Toggle theme" }).tap();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  });

  test("browse filters open and stay accessible", async ({ page }) => {
    await page.goto("browse/");
    await page.getByRole("button", { name: /filters/i }).tap();
    await expect(page.getByRole("region", { name: "Filters" })).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);
  });
});
