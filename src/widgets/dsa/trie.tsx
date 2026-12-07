"use client";

import { RotateCcw } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Visualiser } from "@/widgets/visualiser/Visualiser";

import {
  SEED_WORDS,
  buildTrie,
  layoutTrie,
  normalizeWord,
  searchPrefix,
  type PrefixSearch,
  type TrieLayoutNode,
} from "./trie-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";
const PAD_X = 46;
const PAD_Y = 56;

function nodeFill(node: TrieLayoutNode, highlighted: boolean): string {
  if (node.parentId === -1) return "fill-foreground stroke-foreground";
  if (highlighted) return "fill-primary stroke-primary";
  if (node.isEnd) return "fill-primary/10 stroke-primary";
  return "fill-background stroke-border";
}

function textFill(node: TrieLayoutNode, highlighted: boolean): string {
  if (node.parentId === -1) return "fill-background";
  if (highlighted) return "fill-primary-foreground";
  if (node.isEnd) return "fill-primary";
  return "fill-foreground";
}

function TrieSvg({
  nodes,
  highlight,
}: {
  nodes: TrieLayoutNode[];
  highlight: Set<string>;
}): ReactNode {
  const maxX = Math.max(0, ...nodes.map((n) => n.x));
  const maxDepth = Math.max(0, ...nodes.map((n) => n.depth));
  const width = (maxX + 1) * PAD_X + 40;
  const height = (maxDepth + 1) * PAD_Y + 20;
  const cx = (n: TrieLayoutNode): number => n.x * PAD_X + PAD_X;
  const cy = (n: TrieLayoutNode): number => n.depth * PAD_Y + 24;
  const byId = (id: number): TrieLayoutNode | undefined => nodes[id];

  return (
    <svg
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      className="h-auto w-full"
      role="img"
      aria-label="Prefix tree"
    >
      {nodes.map((node) => {
        const parent = byId(node.parentId);
        if (!parent) return null;
        return (
          <line
            key={`e${String(node.id)}`}
            x1={cx(parent)}
            y1={cy(parent)}
            x2={cx(node)}
            y2={cy(node)}
            strokeWidth={highlight.has(node.prefix) ? 2.5 : 1.5}
            className={
              highlight.has(node.prefix) ? "stroke-primary" : "stroke-border"
            }
          />
        );
      })}
      {nodes.map((node) => {
        const on = highlight.has(node.prefix);
        return (
          <g
            key={`n${String(node.id)}`}
            className="transition-colors duration-200 motion-reduce:transition-none"
          >
            <circle
              cx={cx(node)}
              cy={cy(node)}
              r={node.parentId === -1 ? 11 : 14}
              strokeWidth={1.5}
              className={cn(nodeFill(node, on), "transition-colors")}
            />
            <text
              x={cx(node)}
              y={cy(node) + 4}
              textAnchor="middle"
              className={cn("font-mono text-[0.8rem]", textFill(node, on))}
            >
              {node.parentId === -1 ? "•" : node.char}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function statusText(words: string[], search: PrefixSearch | null): string {
  if (!search) return `Words: ${words.join(", ")}`;
  if (!search.found) return `Prefix "${search.prefix}" not found`;
  return search.matches.length > 0
    ? `Matches for "${search.prefix}": ${search.matches.join(", ")}`
    : `Prefix "${search.prefix}" has no complete words`;
}

export default function TrieWidget(): ReactNode {
  const [words, setWords] = useState<string[]>(() => [...SEED_WORDS]);
  const [search, setSearch] = useState<PrefixSearch | null>(null);
  const [draft, setDraft] = useState("");

  const trie = useMemo(() => buildTrie(words), [words]);
  const nodes = useMemo(() => layoutTrie(trie), [trie]);
  const highlight = useMemo(() => new Set(search?.path ?? []), [search]);

  function handleInsert(): void {
    const word = normalizeWord(draft);
    if (!word || words.includes(word)) return;
    setWords((current) => [...current, word]);
    setSearch(null);
    setDraft("");
  }

  function handleSearch(): void {
    if (!normalizeWord(draft)) return;
    setSearch(searchPrefix(trie, draft));
  }

  function handleReset(): void {
    setWords([...SEED_WORDS]);
    setSearch(null);
    setDraft("");
  }

  const controls = (
    <>
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") handleInsert();
        }}
        aria-label="Word or prefix"
        placeholder="word"
        className="h-9 w-28 rounded-lg border border-input bg-background px-2 font-mono text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
      <Button size="sm" className={PRESS} onClick={handleInsert}>
        Insert
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={PRESS}
        onClick={handleSearch}
      >
        Search
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={PRESS}
        aria-label="Reset"
        onClick={handleReset}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
    </>
  );

  return (
    <Visualiser
      title="Try it: insert words, search a prefix"
      description="A trie stores words by shared prefixes. Insert a word to grow it; search a prefix to light up the path and list the words beneath it."
      controls={controls}
      display={<TrieSvg nodes={nodes} highlight={highlight} />}
      status={statusText(words, search)}
    />
  );
}
