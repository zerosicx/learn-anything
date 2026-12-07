import { afterEach, describe, expect, it, vi } from "vitest";

import { logger } from "@/lib/logger";

describe("logger", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("prefixes every message with the ?? filter marker", () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    logger.info("hello", 1);
    expect(spy).toHaveBeenCalledWith("?? hello", 1);
  });

  it("routes each level to the matching console method", () => {
    const debug = vi
      .spyOn(console, "debug")
      .mockImplementation(() => undefined);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const error = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    logger.debug("d");
    logger.warn("w");
    logger.error("e");

    expect(debug).toHaveBeenCalledWith("?? d");
    expect(warn).toHaveBeenCalledWith("?? w");
    expect(error).toHaveBeenCalledWith("?? e");
  });
});
