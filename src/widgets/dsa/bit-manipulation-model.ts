/*
  Pure model for the Bit Manipulation "bitwise operations" visualiser. All
  operations work on 8-bit unsigned bytes. React-free so the bit maths is
  unit-testable directly.
*/

const BIT_WIDTH = 8;
const BYTE_MASK = 0xff;

export type BitOp = "and" | "or" | "xor" | "not" | "shl" | "shr";

interface BitOpInfo {
  op: BitOp;
  label: string;
  symbol: string;
  /** Whether operand B participates (unary ops hide it). */
  showB: boolean;
}

export const BIT_OPS = [
  { op: "and", label: "AND (&)", symbol: "AND", showB: true },
  { op: "or", label: "OR (|)", symbol: "OR", showB: true },
  { op: "xor", label: "XOR (^)", symbol: "XOR", showB: true },
  { op: "not", label: "NOT (~A)", symbol: "NOT", showB: false },
  { op: "shl", label: "A << 1", symbol: "<< 1", showB: false },
  { op: "shr", label: "A >> 1", symbol: ">> 1", showB: false },
] as const satisfies readonly BitOpInfo[];

export function clampByte(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(BYTE_MASK, Math.trunc(value)));
}

/** Most-significant bit first, so index 0 is the leftmost cell. */
export function toBits(value: number, width: number = BIT_WIDTH): number[] {
  const unsigned = value & ((1 << width) - 1);
  return Array.from(
    { length: width },
    (_, i) => (unsigned >> (width - 1 - i)) & 1,
  );
}

export function bitsToValue(bits: readonly number[]): number {
  return bits.reduce(
    (acc, bit, i) => acc + bit * 2 ** (bits.length - 1 - i),
    0,
  );
}

export function opInfo(op: BitOp): BitOpInfo {
  return BIT_OPS.find((info) => info.op === op) ?? BIT_OPS[0];
}

export function applyOp(a: number, b: number, op: BitOp): number {
  const x = clampByte(a);
  const y = clampByte(b);
  switch (op) {
    case "and":
      return x & y;
    case "or":
      return x | y;
    case "xor":
      return x ^ y;
    case "not":
      return ~x & BYTE_MASK;
    case "shl":
      return (x << 1) & BYTE_MASK;
    case "shr":
      return x >> 1;
  }
}
