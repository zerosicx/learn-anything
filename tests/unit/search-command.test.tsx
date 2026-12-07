import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SearchCommand } from "@/components/search/SearchCommand";
import { buildSearchIndex } from "@/lib/search/build-index";
import { createSearchClient } from "@/lib/search/search-client";

import { SAMPLE_CONTENT } from "./search-fixtures";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const loadClient = () =>
  Promise.resolve(createSearchClient(buildSearchIndex(SAMPLE_CONTENT)));

function setup() {
  push.mockClear();
  const user = userEvent.setup();
  render(<SearchCommand loadClient={loadClient} />);
  return user;
}

describe("SearchCommand", () => {
  it("opens from the trigger button", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: /search/i }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("opens with Cmd+K and closes with Escape", async () => {
    const user = setup();
    await user.keyboard("{Meta>}k{/Meta}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("opens with Ctrl+K", async () => {
    const user = setup();
    await user.keyboard("{Control>}k{/Control}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("shows ranked results as you type", async () => {
    const user = setup();
    await user.keyboard("{Meta>}k{/Meta}");
    await user.keyboard("lazy");
    expect(await screen.findByText("Lazy loading")).toBeInTheDocument();
    expect(screen.queryByText("Heal my gut")).not.toBeInTheDocument();
  });

  it("shows an empty state", async () => {
    const user = setup();
    await user.keyboard("{Meta>}k{/Meta}");
    await user.keyboard("zzzzqqq");
    expect(await screen.findByText(/no results/i)).toBeInTheDocument();
  });

  it("navigates to the chosen result and closes", async () => {
    const user = setup();
    await user.keyboard("{Meta>}k{/Meta}");
    await user.keyboard("lazy");
    await user.click(await screen.findByText("Lazy loading"));
    expect(push).toHaveBeenCalledWith("/software-engineering/lazy-loading/");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("filters by category chip", async () => {
    const user = setup();
    await user.keyboard("{Meta>}k{/Meta}");
    await user.click(
      await screen.findByRole("button", { name: "Food & Nutrition" }),
    );
    expect(await screen.findByText("Heal my gut")).toBeInTheDocument();
    expect(screen.queryByText("Lazy loading")).not.toBeInTheDocument();
  });

  it("shows an error message when the index fails to load", async () => {
    const user = userEvent.setup();
    render(
      <SearchCommand loadClient={() => Promise.reject(new Error("offline"))} />,
    );
    await user.keyboard("{Meta>}k{/Meta}");
    expect(
      await screen.findByText(/couldn.t load search/i),
    ).toBeInTheDocument();
  });
});
