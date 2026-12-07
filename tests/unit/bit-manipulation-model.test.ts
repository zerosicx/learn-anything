import { describe, expect, it } from "vitest";

import {
  applyOp,
  bitsToValue,
  clampByte,
  opInfo,
  toBits,
} from "@/widgets/dsa/bit-manipulation-model";

describe("clampByte", () => {
  it("keeps values within 0..255", () => {
    expect(clampByte(-5)).toBe(0);
    expect(clampByte(999)).toBe(255);
    expect(clampByte(42)).toBe(42);
  });

  it("treats NaN as zero", () => {
    expect(clampByte(Number.NaN)).toBe(0);
  });
});

describe("toBits / bitsToValue", () => {
  it("renders most-significant bit first", () => {
    expect(toBits(42)).toEqual([0, 0, 1, 0, 1, 0, 1, 0]);
  });

  it("round-trips a value through its bits", () => {
    for (const value of [0, 1, 42, 27, 128, 255]) {
      expect(bitsToValue(toBits(value))).toBe(value);
    }
  });
});

describe("applyOp", () => {
  it("computes the binary operators", () => {
    expect(applyOp(42, 27, "and")).toBe(42 & 27);
    expect(applyOp(42, 27, "or")).toBe(42 | 27);
    expect(applyOp(42, 27, "xor")).toBe(42 ^ 27);
  });

  it("keeps unary operators within a byte", () => {
    expect(applyOp(42, 0, "not")).toBe(~42 & 0xff);
    expect(applyOp(200, 0, "shl")).toBe((200 << 1) & 0xff);
    expect(applyOp(42, 0, "shr")).toBe(42 >> 1);
  });

  it("clamps out-of-range operands before computing", () => {
    expect(applyOp(300, -1, "and")).toBe(255 & 0);
  });
});

describe("opInfo", () => {
  it("hides operand B for unary operators", () => {
    expect(opInfo("not").showB).toBe(false);
    expect(opInfo("shl").showB).toBe(false);
    expect(opInfo("and").showB).toBe(true);
  });
});
