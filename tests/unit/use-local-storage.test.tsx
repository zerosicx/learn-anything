import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useLocalStorageItem } from "@/lib/use-local-storage";

describe("useLocalStorageItem", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("reads an existing value", () => {
    window.localStorage.setItem("k", "v");
    const { result } = renderHook(() => useLocalStorageItem("k"));
    expect(result.current[0]).toBe("v");
  });

  it("is null when nothing is stored", () => {
    const { result } = renderHook(() => useLocalStorageItem("missing"));
    expect(result.current[0]).toBeNull();
  });

  it("writes through and re-renders subscribers", () => {
    const { result } = renderHook(() => useLocalStorageItem("k"));
    act(() => {
      result.current[1]("B");
    });
    expect(result.current[0]).toBe("B");
    expect(window.localStorage.getItem("k")).toBe("B");
  });

  it("removes the key when set to null", () => {
    window.localStorage.setItem("k", "v");
    const { result } = renderHook(() => useLocalStorageItem("k"));
    act(() => {
      result.current[1](null);
    });
    expect(result.current[0]).toBeNull();
    expect(window.localStorage.getItem("k")).toBeNull();
  });

  it("renders null on the server snapshot", async () => {
    const { renderToString } = await import("react-dom/server");
    window.localStorage.setItem("k", "v");
    function Probe() {
      const [value] = useLocalStorageItem("k");
      return <span>{value ?? "none"}</span>;
    }
    expect(renderToString(<Probe />)).toContain("none");
  });
});
