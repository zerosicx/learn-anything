import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import TrieWidget from "@/widgets/dsa/trie";

function status(): HTMLElement {
  return screen.getByText(/^(Words:|Matches|Prefix)/);
}

describe("TrieWidget", () => {
  it("renders the seed words inside the visualiser scaffold", () => {
    render(<TrieWidget />);
    expect(screen.getByText("Interactive")).toBeInTheDocument();
    expect(status()).toHaveTextContent(/Words: cat, car, card, care, do, dog/);
  });

  it("lists the words under a searched prefix", () => {
    render(<TrieWidget />);
    fireEvent.change(screen.getByLabelText("Word or prefix"), {
      target: { value: "car" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(status()).toHaveTextContent(/Matches for "car": car, card, care/);
  });

  it("inserts a new word", () => {
    render(<TrieWidget />);
    fireEvent.change(screen.getByLabelText("Word or prefix"), {
      target: { value: "dot" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Insert" }));
    expect(status()).toHaveTextContent(/dot/);
  });

  it("reports a prefix that is not present", () => {
    render(<TrieWidget />);
    fireEvent.change(screen.getByLabelText("Word or prefix"), {
      target: { value: "zzz" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(status()).toHaveTextContent(/not found/);
  });
});
