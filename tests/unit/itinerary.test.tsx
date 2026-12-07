import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ItineraryWidget from "@/widgets/itinerary/itinerary";

import trip from "../../content/itineraries/easter-trip-2026.json";

describe("ItineraryWidget", () => {
  it("renders every stop in order with its time", () => {
    render(<ItineraryWidget data={trip} />);
    const stops = screen.getAllByRole("heading", { level: 3 });
    expect(stops.map((heading) => heading.textContent)).toEqual(
      trip.stops.map((stop) => stop.name),
    );
    expect(screen.getByText("9:30 AM")).toBeVisible();
  });

  it("shows the trip notice", () => {
    render(<ItineraryWidget data={trip} />);
    expect(screen.getByRole("note")).toHaveTextContent("Good Friday heads up");
  });

  it("links each stop to directions", () => {
    render(<ItineraryWidget data={trip} />);
    const links = screen.getAllByRole("link", { name: /get directions/i });
    expect(links).toHaveLength(trip.stops.length);
    expect(links[0]).toHaveAttribute(
      "href",
      "https://www.google.com/maps/search/?api=1&query=Wentworth%20Point%20NSW%20Australia",
    );
  });

  it("jumps to a stop from the timeline navigation", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    render(<ItineraryWidget data={trip} />);
    const nav = screen.getByRole("navigation", { name: /jump to stop/i });
    fireEvent.click(within(nav).getByRole("button", { name: "Bellyfish" }));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(
      document.getElementById("stop-4"),
    );
    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });
    vi.unstubAllGlobals();
  });

  it("reveals the backup cafe on demand", () => {
    render(<ItineraryWidget data={trip} />);
    const toggle = screen.getByRole("button", { name: /backup cafe/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Tommy's Cafe")).toBeNull();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Tommy's Cafe")).toBeVisible();
  });

  it("explains itself when the data is malformed", () => {
    render(<ItineraryWidget data={{ stops: [] }} />);
    expect(screen.getByRole("alert")).toHaveTextContent(/could not be loaded/i);
  });
});

describe("ItineraryWidget timeline", () => {
  it("colour-codes each stop and its jump button by the kind of stop", () => {
    render(<ItineraryWidget data={trip} />);
    const kinds = trip.stops.map((stop) => stop.kind);
    const items = within(screen.getByRole("list", { name: /stops/i }))
      .getAllByRole("listitem")
      .filter((item) => item.id.startsWith("stop-"));
    expect(items.map((item) => item.dataset.kind)).toEqual(kinds);
    const nav = screen.getByRole("navigation", { name: /jump to stop/i });
    const markers = within(nav)
      .getAllByRole("button")
      .map((button) => button.querySelector("[data-kind]"));
    expect(markers.map((marker) => marker?.getAttribute("data-kind"))).toEqual(
      kinds,
    );
  });

  it("marks the stop being read on the timeline and in the jump bar", () => {
    type Report = (
      entries: { target: Element | null; isIntersecting: boolean }[],
    ) => void;
    let report: Report = () => undefined;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: Report) {
          report = callback;
        }
        observe(): void {}
        disconnect(): void {}
      },
    );
    render(<ItineraryWidget data={trip} />);
    const target = document.getElementById("stop-3");
    act(() => {
      report([{ target, isIntersecting: true }]);
    });
    expect(target).toHaveAttribute("data-active", "true");
    expect(document.getElementById("stop-2")).toHaveAttribute(
      "data-active",
      "false",
    );
    const nav = screen.getByRole("navigation", { name: /jump to stop/i });
    expect(
      within(nav).getByRole("button", { name: "Painter's Rock" }),
    ).toHaveAttribute("aria-current", "location");
    vi.unstubAllGlobals();
  });
});
