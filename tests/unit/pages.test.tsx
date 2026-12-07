import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import AboutPage from "../../app/about/page";
import HomePage from "../../app/page";

describe("home page", () => {
  it("leads with the hero and a way into browse", async () => {
    render(await HomePage());
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /explained until they click/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Browse everything" }),
    ).toHaveAttribute("href", "/browse/");
  });

  it("lists every topic with its count, linking to a filtered browse", async () => {
    render(await HomePage());
    const topics = screen.getByRole("list", { name: "Topics" });
    expect(
      within(topics).getByRole("link", { name: /Food & Nutrition/ }),
    ).toHaveAttribute("href", "/browse/?category=food-and-nutrition");
    expect(within(topics).getAllByRole("listitem")).toHaveLength(3);
  });

  it("links popular tags to browse", async () => {
    render(await HomePage());
    const popular = screen.getByRole("list", { name: "Popular tags" });
    const links = within(popular).getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^\/browse\/\?tag=[a-z0-9-]+$/);
    }
  });

  it("shows the latest content as cards", async () => {
    render(await HomePage());
    const latest = screen.getByRole("list", { name: "Latest" });
    expect(
      within(latest).getByRole("link", { name: "Easter road trip 2026" }),
    ).toHaveAttribute("href", "/travel-and-plans/easter-trip-2026/");
  });
});

describe("about page", () => {
  it("introduces Hannah and counts content by format", async () => {
    render(await AboutPage());
    expect(
      screen.getByRole("heading", { level: 1, name: /hi, i.m hannah/i }),
    ).toBeInTheDocument();
    const stats = screen.getByRole("list", { name: "Content by format" });
    expect(within(stats).getByText("Resources")).toBeInTheDocument();
    expect(within(stats).getAllByRole("listitem")).toHaveLength(4);
  });

  it("offers browse and the GitHub source as next steps", async () => {
    render(await AboutPage());
    expect(
      screen.getByRole("link", { name: "Start browsing" }),
    ).toHaveAttribute("href", "/browse/");
    expect(
      screen.getByRole("link", { name: /source on github/i }),
    ).toHaveAttribute("href", "https://github.com/zerosicx/learn-anything");
  });
});
