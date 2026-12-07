import { describe, expect, it } from "vitest";

import {
  directionsUrl,
  nextActiveStop,
  stopId,
} from "@/widgets/itinerary/itinerary-model";

describe("stopId", () => {
  it("numbers stops from one so anchors read naturally", () => {
    expect(stopId(0)).toBe("stop-1");
    expect(stopId(4)).toBe("stop-5");
  });
});

describe("directionsUrl", () => {
  it("builds an encoded Google Maps search link", () => {
    expect(directionsUrl("Tommy's Cafe, Gosford")).toBe(
      "https://www.google.com/maps/search/?api=1&query=Tommy's%20Cafe%2C%20Gosford",
    );
  });
});

describe("nextActiveStop", () => {
  it("activates the stop that scrolled into view", () => {
    expect(
      nextActiveStop("stop-1", [
        { id: "stop-1", isIntersecting: false },
        { id: "stop-2", isIntersecting: true },
      ]),
    ).toBe("stop-2");
  });

  it("prefers the last intersecting stop in a batch", () => {
    expect(
      nextActiveStop(null, [
        { id: "stop-2", isIntersecting: true },
        { id: "stop-3", isIntersecting: true },
      ]),
    ).toBe("stop-3");
  });

  it("keeps the current stop while nothing is in the reading band", () => {
    expect(
      nextActiveStop("stop-3", [{ id: "stop-3", isIntersecting: false }]),
    ).toBe("stop-3");
  });
});
