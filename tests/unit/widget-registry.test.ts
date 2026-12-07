import { describe, expect, it } from "vitest";

import { widgetRegistry } from "@/widgets/registry";

describe("widget registry", () => {
  it("registers the Arrays & Hashing reference widget", () => {
    expect(Object.keys(widgetRegistry)).toContain("dsa:array");
  });

  it("registers the work-style quiz widget", () => {
    expect(Object.keys(widgetRegistry)).toContain("quiz:work-style");
  });

  it("uses namespaced <group>:<name> keys", () => {
    for (const key of Object.keys(widgetRegistry)) {
      expect(key).toMatch(/^[a-z0-9-]+:[a-z0-9-]+$/);
    }
  });

  it("resolves each loader to a module with a component default export", async () => {
    for (const loader of Object.values(widgetRegistry)) {
      const mod = await loader();
      expect(typeof mod.default).toBe("function");
    }
  });
});
