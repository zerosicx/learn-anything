import { describe, expect, it } from "vitest";

import {
  MODULES,
  finishLoad,
  idleLoad,
  startLoad,
} from "@/widgets/demo/lazy-loading-model";

const criticalCount = MODULES.filter((module) => module.critical).length;

describe("idleLoad", () => {
  it("leaves every module pending with no status", () => {
    const idle = idleLoad();
    expect(idle.states.every((state) => state === "pending")).toBe(true);
    expect(idle.status).toBe("");
  });
});

describe("eager loading", () => {
  it("downloads every module at once", () => {
    const started = startLoad("eager");
    expect(started.states.every((state) => state === "loading")).toBe(true);
  });

  it("finishes with the whole bundle loaded", () => {
    const done = finishLoad("eager");
    expect(done.states.every((state) => state === "loaded")).toBe(true);
    expect(done.status).toContain("562 KB");
  });
});

describe("lazy loading", () => {
  it("downloads only the critical modules and defers the rest", () => {
    const started = startLoad("lazy");
    expect(started.states.filter((state) => state === "loading")).toHaveLength(
      criticalCount,
    );
    expect(started.states.filter((state) => state === "deferred")).toHaveLength(
      MODULES.length - criticalCount,
    );
  });

  it("finishes with only the critical modules loaded", () => {
    const done = finishLoad("lazy");
    expect(done.states.filter((state) => state === "loaded")).toHaveLength(
      criticalCount,
    );
    expect(done.status).toContain("67 KB");
  });
});
