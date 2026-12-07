/*
  Pure model for the Trie visualiser (Chapter 8). Builds a prefix tree from a
  word list, lays it out for SVG rendering, and resolves prefix searches. Kept
  free of React so the structure, layout and search are unit-testable; the
  component derives everything from the word list during render.
*/

export const SEED_WORDS: readonly string[] = [
  "cat",
  "car",
  "card",
  "care",
  "do",
  "dog",
];

interface TrieNode {
  children: Record<string, TrieNode>;
  isEnd: boolean;
}

export interface TrieLayoutNode {
  id: number;
  parentId: number;
  /** The single character on the edge from the parent (empty for the root). */
  char: string;
  /** The full prefix from the root to this node. */
  prefix: string;
  isEnd: boolean;
  /** Horizontal slot (leaves increment it; parents centre over children). */
  x: number;
  /** Depth from the root. */
  depth: number;
}

export interface PrefixSearch {
  prefix: string;
  found: boolean;
  /** Prefixes along the matched path, for edge/node highlighting. */
  path: string[];
  /** Complete words under the prefix. */
  matches: string[];
}

export function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z]/g, "");
}

function makeNode(): TrieNode {
  return { children: {}, isEnd: false };
}

export function buildTrie(words: Iterable<string>): TrieNode {
  const root = makeNode();
  for (const raw of words) {
    const word = normalizeWord(raw);
    if (!word) continue;
    let node = root;
    for (const ch of word) {
      node.children[ch] ??= makeNode();
      node = node.children[ch];
    }
    node.isEnd = true;
  }
  return root;
}

export function collectWords(node: TrieNode, prefix = ""): string[] {
  const out: string[] = [];
  if (node.isEnd) out.push(prefix);
  for (const ch of Object.keys(node.children).sort()) {
    const child = node.children[ch];
    if (child) out.push(...collectWords(child, prefix + ch));
  }
  return out;
}

export function searchPrefix(root: TrieNode, rawPrefix: string): PrefixSearch {
  const prefix = normalizeWord(rawPrefix);
  const path: string[] = [];
  let node = root;
  for (let i = 0; i < prefix.length; i++) {
    const ch = prefix[i] ?? "";
    const child = node.children[ch];
    if (!child) {
      return { prefix, found: false, path, matches: [] };
    }
    path.push(prefix.slice(0, i + 1));
    node = child;
  }
  return { prefix, found: true, path, matches: collectWords(node, prefix) };
}

/**
 * Lay the trie out left-to-right: leaves take the next horizontal slot and each
 * parent is centred over its children. Returns nodes in stable id order.
 */
export function layoutTrie(root: TrieNode): TrieLayoutNode[] {
  const nodes: TrieLayoutNode[] = [];
  let nextX = 0;

  function walk(
    node: TrieNode,
    depth: number,
    parentId: number,
    prefix: string,
  ): number {
    const id = nodes.length;
    const entry: TrieLayoutNode = {
      id,
      parentId,
      char: prefix.slice(-1),
      prefix,
      isEnd: node.isEnd,
      x: 0,
      depth,
    };
    nodes.push(entry);

    const keys = Object.keys(node.children).sort();
    if (keys.length === 0) {
      entry.x = nextX;
      nextX += 1;
      return id;
    }

    const childIds = keys.map((ch) => {
      const child = node.children[ch];
      return child ? walk(child, depth + 1, id, prefix + ch) : id;
    });
    const first = nodes[childIds[0] ?? id];
    const last = nodes[childIds[childIds.length - 1] ?? id];
    entry.x = ((first?.x ?? 0) + (last?.x ?? 0)) / 2;
    return id;
  }

  walk(root, 0, -1, "");
  return nodes;
}
