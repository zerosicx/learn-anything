import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChapterNav } from "@/components/content-detail/chapter-nav";
import { CopyLinkButton } from "@/components/content-detail/copy-link-button";
import { DetailHeader } from "@/components/content-detail/detail-header";
import { DetailLayout } from "@/components/content-detail/detail-layout";
import { InteractiveBody } from "@/components/content-detail/interactive-body";
import { RelatedList } from "@/components/content-detail/related-list";
import { SeriesHub } from "@/components/content-detail/series-hub";
import { TableOfContents } from "@/components/content-detail/table-of-contents";
import type { ArticleContent, ContentSummary, SeriesContent } from "@/content";

const article: ArticleContent = {
  kind: "article",
  slug: "heal-my-gut",
  title: "Heal my gut",
  description: "Gut-friendly foods.",
  category: "food-and-nutrition",
  format: "resource",
  tags: ["gluten-free", "detox"],
  publishedAt: "2026-01-20",
  updatedAt: "2026-03-02",
  draft: false,
  widgets: [],
};

const series: SeriesContent = {
  kind: "series",
  slug: "dsa",
  title: "DSA in TypeScript",
  description: "Sixteen chapters.",
  category: "software-engineering",
  format: "tutorial",
  tags: [],
  publishedAt: "2026-01-01",
  draft: false,
  sections: [
    {
      label: "Foundations",
      chapters: [
        { slug: "01-arrays", title: "Arrays & Hashing" },
        { slug: "02-pointers", title: "Two Pointers" },
      ],
    },
  ],
};

describe("DetailHeader", () => {
  it("shows the title, description, meta and a breadcrumb back to the category", () => {
    render(<DetailHeader meta={article} minutes={4} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Heal my gut" }),
    ).toBeVisible();
    expect(screen.getByText("Gut-friendly foods.")).toBeVisible();
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(
      within(crumbs).getByRole("link", { name: /Food & Nutrition/ }),
    ).toHaveAttribute("href", "/browse/?category=food-and-nutrition");
    expect(screen.getByText("Resource")).toBeVisible();
    expect(screen.getByText("Updated 2 Mar 2026")).toBeVisible();
    expect(screen.getByText("4 min read")).toBeVisible();
    const tags = screen.getByRole("list", { name: "Tags" });
    expect(within(tags).getByText("Gluten-Free")).toBeVisible();
    expect(within(tags).getByText("Detox")).toBeVisible();
  });

  it("labels series chapters with their position", () => {
    render(
      <DetailHeader
        meta={article}
        minutes={1}
        chapter={{ seriesTitle: "DSA in TypeScript", index: 1, total: 16 }}
      />,
    );
    expect(
      screen.getByText("DSA in TypeScript, chapter 1 of 16"),
    ).toBeVisible();
  });
});

describe("DetailLayout", () => {
  it("renders inside the site layout's main landmark instead of its own", () => {
    const { container } = render(
      <DetailLayout header={<h1>Title</h1>} headings={[]}>
        <p>Body</p>
      </DetailLayout>,
    );
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
    expect(container.firstElementChild?.tagName).toBe("DIV");
  });
});

describe("TableOfContents", () => {
  it("links to each section heading", () => {
    render(
      <TableOfContents
        headings={[
          { id: "what-is-an-array", text: "What is an array?" },
          { id: "hash-maps", text: "Hash maps" },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "On this page" });
    expect(
      within(nav).getByRole("link", { name: "Hash maps" }),
    ).toHaveAttribute("href", "#hash-maps");
  });

  it("renders nothing when there are no headings", () => {
    const { container } = render(<TableOfContents headings={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("SeriesHub", () => {
  it("lists every section and links each chapter in order", () => {
    render(<SeriesHub series={series} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Foundations" }),
    ).toBeVisible();
    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/software-engineering/dsa/01-arrays/",
      "/software-engineering/dsa/02-pointers/",
    ]);
    expect(links[1]).toHaveTextContent("2");
    expect(links[1]).toHaveTextContent("Two Pointers");
  });

  it("shows a chapter's description when the manifest has one", () => {
    render(
      <SeriesHub
        series={{
          ...series,
          sections: [
            {
              label: "Foundations",
              chapters: [
                {
                  slug: "01-arrays",
                  title: "Arrays & Hashing",
                  description: "Dynamic arrays and hash maps.",
                },
              ],
            },
          ],
        }}
      />,
    );
    expect(screen.getByRole("link")).toHaveTextContent(
      "Dynamic arrays and hash maps.",
    );
  });
});

describe("ChapterNav", () => {
  it("links the previous and next chapters", () => {
    render(
      <ChapterNav
        basePath="/software-engineering/dsa"
        previous={{ slug: "01-arrays", title: "Arrays & Hashing" }}
        next={null}
      />,
    );
    expect(
      screen.getByRole("link", { name: /Previous chapter.*Arrays & Hashing/ }),
    ).toHaveAttribute("href", "/software-engineering/dsa/01-arrays/");
    expect(screen.queryByText(/Next chapter/)).not.toBeInTheDocument();
  });
});

describe("RelatedList", () => {
  const items: ContentSummary[] = [
    {
      kind: "series",
      slug: "dsa",
      title: "DSA in TypeScript",
      description: "Chapters.",
      category: "software-engineering",
      format: "tutorial",
      tags: [],
      publishedAt: "2026-01-01",
      draft: false,
    },
  ];

  it("links related items with their format", () => {
    render(<RelatedList items={items} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Related" }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: /DSA in TypeScript/ }),
    ).toHaveAttribute("href", "/software-engineering/dsa/");
    expect(screen.getByText("Tutorial")).toBeVisible();
  });

  it("renders nothing without items", () => {
    const { container } = render(<RelatedList items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("InteractiveBody", () => {
  it("embeds the registered widget for the item", async () => {
    render(<InteractiveBody widgetKey="dsa:array" data={undefined} />);
    expect(await screen.findByText("Try it: push and pop")).toBeVisible();
  });

  it("shows a calm empty state when no widget is registered yet", () => {
    render(<InteractiveBody widgetKey="itinerary:unknown" data={undefined} />);
    expect(
      screen.getByText("This interactive piece is not available yet."),
    ).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("CopyLinkButton", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("copies the page URL and confirms", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    render(<CopyLinkButton />);
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));

    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(
      await screen.findByRole("button", { name: "Link copied" }),
    ).toBeVisible();
  });
});
