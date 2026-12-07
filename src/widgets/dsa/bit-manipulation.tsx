"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  BIT_OPS,
  applyOp,
  clampByte,
  opInfo,
  toBits,
  type BitOp,
} from "./bit-manipulation-model";

const INPUT_CLASS =
  "h-9 w-16 rounded-lg border border-input bg-background px-2 text-center font-mono text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

function toBitOp(value: string): BitOp {
  return BIT_OPS.find((entry) => entry.op === value)?.op ?? "and";
}

function BitRow({ label, bits }: { label: string; bits: number[] }): ReactNode {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 text-right font-mono text-xs text-muted-foreground">
        {label}
      </span>
      <div className="flex gap-1">
        {bits.map((bit, i) => (
          <span
            key={i}
            className={cn(
              "flex size-8 items-center justify-center rounded-md border font-mono text-sm",
              bit === 1
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground",
            )}
          >
            {bit}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function BitManipulationWidget(): ReactNode {
  const [aRaw, setARaw] = useState("42");
  const [bRaw, setBRaw] = useState("27");
  const [op, setOp] = useState<BitOp>("xor");

  const a = clampByte(Number.parseInt(aRaw, 10));
  const b = clampByte(Number.parseInt(bRaw, 10));
  const info = opInfo(op);
  const result = applyOp(a, b, op);

  const status = info.showB
    ? `${String(a)} ${info.symbol} ${String(b)} = ${String(result)}`
    : `${info.symbol} ${String(a)} = ${String(result)}`;

  const controls = (
    <>
      <label className="flex items-center gap-1.5 text-sm font-medium">
        A
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={255}
          value={aRaw}
          onChange={(e) => setARaw(e.target.value)}
          aria-label="Value A"
          className={INPUT_CLASS}
        />
      </label>
      <label className="flex items-center gap-1.5 text-sm font-medium">
        B
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={255}
          value={bRaw}
          onChange={(e) => setBRaw(e.target.value)}
          aria-label="Value B"
          className={INPUT_CLASS}
        />
      </label>
      <select
        value={op}
        onChange={(e) => setOp(toBitOp(e.target.value))}
        aria-label="Bitwise operator"
        className="h-9 rounded-lg border border-input bg-background px-2 font-mono text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {BIT_OPS.map((entry) => (
          <option key={entry.op} value={entry.op}>
            {entry.label}
          </option>
        ))}
      </select>
    </>
  );

  return (
    <Visualiser
      title="Try it: bitwise operations"
      description="Two 8-bit bytes, most-significant bit on the left. Lit cells are 1s; the result updates live as you change the inputs or operator."
      controls={controls}
      display={
        <div className="flex flex-col gap-2 py-2">
          <BitRow label={`A (${String(a)})`} bits={toBits(a)} />
          {info.showB ? (
            <BitRow label={`B (${String(b)})`} bits={toBits(b)} />
          ) : null}
          <div className="ml-20 border-t border-border" />
          <BitRow
            label={`${info.symbol} (${String(result)})`}
            bits={toBits(result)}
          />
        </div>
      }
      status={status}
    />
  );
}
