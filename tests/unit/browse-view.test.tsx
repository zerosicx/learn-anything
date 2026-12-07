import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BrowseView } from "@/components/browse/BrowseView";

import { SAMPLE_CONTENT } from "./search-fixtures";

let query = "";
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(query),
}));

const published = SAMPLE_CONTENT.filter((item) => !item.draft);

function renderAt(search: string) {
  query = search;
  return render(<BrowseView items={published} />);
}

function resultTitles(): string[] {
  const results = screen.getByRole("list", { name: "Results" });
  return within(results)
    .getAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent);
}

describe("BrowseView results", () => {
  beforeEach(() => {
    query = "";
  });

  it("shows every item when no filter is set", () => {
    renderAt("");
    expect(resultTitles()).toHaveLength(published.length);
    expect(screen.getByText(/showing 5 of 5/i)).toBeInTheDocument();
  });

  it("filters by category from the URL", () => {
    renderAt("category=food-and-nutrition");
    expect(resultTitles()).toEqual(["Heal my gut"]);
  });

  it("filters by format from the URL", () => {
    renderAt("format=interactive");
    expect(resultTitles()).toEqual(["Binary trees", "Easter trip 2026"]);
  });

  it("filters by tag from the URL", () => {
    renderAt("tag=react");
    expect(resultTitles()).toEqual(["Lazy loading"]);
  });

  it("ANDs facets together", () => {
    renderAt("category=software-engineering&format=interactive");
    expect(resultTitles()).toEqual(["Binary trees"]);
  });

  it("links each card to its detail page", () => {
    renderAt("tag=react");
    expect(screen.getByRole("link", { name: "Lazy loading" })).toHaveAttribute(
      "href",
      "/software-engineering/lazy-loading/",
    );
  });
});

describe("BrowseView filters", () => {
  beforeEach(() => {
    query = "";
  });

  it("shows counts that respect the other active facets", () => {
    renderAt("format=interactive");
    const filters = screen.getByRole("region", { name: "Filters" });
    expect(
      within(filters).getByRole("link", { name: /Software Engineering 1/ }),
    ).toHaveAttribute(
      "href",
      "/browse/?category=software-engineering&format=interactive",
    );
  });

  it("marks the selected chips and links them to toggle off", () => {
    renderAt("category=travel-and-plans&tag=nsw");
    const filters = screen.getByRole("region", { name: "Filters" });
    const selected = within(filters).getByRole("link", { name: /NSW/ });
    expect(selected).toHaveAttribute("aria-current", "true");
    expect(selected).toHaveAttribute(
      "href",
      "/browse/?category=travel-and-plans",
    );
    expect(
      within(filters).getByRole("link", { name: /^Everything/ }),
    ).toHaveAttribute("href", "/browse/?tag=nsw");
  });

  it("hides tags that no matching item uses", () => {
    renderAt("category=food-and-nutrition");
    const filters = screen.getByRole("region", { name: "Filters" });
    expect(within(filters).queryByRole("link", { name: /React/ })).toBeNull();
    expect(
      within(filters).getByRole("link", { name: /Gluten-Free 1/ }),
    ).toBeInTheDocument();
  });

  it("shows an empty state with a way back when nothing matches", () => {
    renderAt("category=food-and-nutrition&format=video");
    expect(screen.queryByRole("list", { name: "Results" })).toBeNull();
    expect(
      screen.getByText(/nothing matches these filters/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute(
      "href",
      "/browse/",
    );
  });

  it("collapses the filters behind a toggle on small screens", async () => {
    const user = userEvent.setup();
    renderAt("tag=nsw");
    const toggle = screen.getByRole("button", { name: /filters/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveTextContent("1");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });
});
