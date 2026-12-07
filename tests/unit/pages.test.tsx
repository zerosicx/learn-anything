import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import AboutPage from "../../app/about/page";
import HomePage from "../../app/page";

/** Renders home and waits for the lazily loaded hero widget to settle. */
async function renderHome() {
  render(await HomePage());
  await screen.findByRole("button", { name: "Push" });
}

describe("home page", () => {
  it("leads with the hero and a way into browse", async () => {
    await renderHome();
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

  it("embeds the live dynamic array demo with a link to its lesson", async () => {
    await renderHome();
    const demo = screen.getByRole("region", {
      name: "How does an array grow?",
    });
    expect(
      within(demo).getByRole("link", { name: /Full lesson/ }),
    ).toHaveAttribute(
      "href",
      "/software-engineering/dsa/01-arrays-and-hashing/",
    );
    fireEvent.click(within(demo).getByRole("button", { name: "Push" }));
    expect(within(demo).getByText(/^Length 6/)).toBeInTheDocument();
  });

  it("lists every topic with its count, linking to a filtered browse", async () => {
    await renderHome();
    const topics = screen.getByRole("list", { name: "Topics" });
    expect(
      within(topics).getByRole("link", { name: /Food & Nutrition/ }),
    ).toHaveAttribute("href", "/browse/?category=food-and-nutrition");
    expect(within(topics).getAllByRole("listitem")).toHaveLength(3);
  });

  it("links popular tags to browse", async () => {
    await renderHome();
    const popular = screen.getByRole("list", { name: "Popular tags" });
    const links = within(popular).getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^\/browse\/\?tag=[a-z0-9-]+$/);
    }
  });

  it("shows the latest content as cards", async () => {
    await renderHome();
    const latest = screen.getByRole("list", { name: "Latest" });
    expect(
      within(latest).getByRole("link", {
        name: "Easter road trip: Good Friday",
      }),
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
