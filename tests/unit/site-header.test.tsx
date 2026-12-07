import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

let pathname = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push: vi.fn() }),
}));

describe("SiteHeader", () => {
  it("links the logo home and renders the primary nav", () => {
    pathname = "/";
    render(<SiteHeader />);
    expect(
      screen.getByRole("link", { name: "Learn Anything home" }),
    ).toHaveAttribute("href", "/");
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(within(nav).getByRole("link", { name: "Browse" })).toHaveAttribute(
      "href",
      "/browse/",
    );
    expect(within(nav).getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about/",
    );
  });

  it("marks the current section in the nav", () => {
    pathname = "/browse/";
    render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(within(nav).getByRole("link", { name: "Browse" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      within(nav).getByRole("link", { name: "About" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("mounts the search trigger and the theme toggle", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Toggle theme" }),
    ).toBeInTheDocument();
  });
});

describe("SiteFooter", () => {
  it("links to browse, about and the source on GitHub", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(
      within(footer).getByRole("link", { name: "Browse" }),
    ).toHaveAttribute("href", "/browse/");
    expect(
      within(footer).getByRole("link", { name: /GitHub/ }),
    ).toHaveAttribute("href", "https://github.com/zerosicx/learn-anything");
  });
});
