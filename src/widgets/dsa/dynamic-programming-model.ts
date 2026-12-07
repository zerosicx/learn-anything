/*
  Pure model for the Dynamic Programming "Fibonacci memoisation" visualiser.
  `buildFib` records the recursive call tree and an ordered list of steps (call,
  base case, cache hit, computed result) with a snapshot of the memo table at
  each step. `layoutFib` assigns tree coordinates. Both are React-free so the
  recursion order and caching behaviour are unit-testable in isolation.
*/

export const FIB_OPTIONS: readonly number[] = [4, 5, 6, 7];

export type FibStepType = "call" | "base" | "cached" | "computed";

export interface FibNode {
  id: number;
  val: number;
  parentId: number;
  cached: boolean;
  result: number | null;
}

export interface FibStep {
  type: FibStepType;
  nodeId: number;
  val: number;
  result: number | null;
  memo: Record<number, number>;
  message: string;
}

export interface FibRun {
  steps: FibStep[];
  nodes: FibNode[];
}

export interface Point {
  x: number;
  y: number;
}

export function buildFib(n: number): FibRun {
  const steps: FibStep[] = [];
  const nodes: FibNode[] = [];
  const memo: Record<number, number> = {};
  let nextId = 0;

  function visit(val: number, parentId: number): number {
    const node: FibNode = {
      id: nextId++,
      val,
      parentId,
      cached: false,
      result: null,
    };
    nodes.push(node);

    if (val <= 1) {
      memo[val] = val;
      node.result = val;
      steps.push({
        type: "base",
        nodeId: node.id,
        val,
        result: val,
        memo: { ...memo },
        message: `fib(${String(val)}) = ${String(val)} (base case)`,
      });
      return val;
    }

    const hit = memo[val];
    if (hit !== undefined) {
      node.cached = true;
      node.result = hit;
      steps.push({
        type: "cached",
        nodeId: node.id,
        val,
        result: hit,
        memo: { ...memo },
        message: `fib(${String(val)}) = ${String(hit)} (cached!)`,
      });
      return hit;
    }

    steps.push({
      type: "call",
      nodeId: node.id,
      val,
      result: null,
      memo: { ...memo },
      message: `Computing fib(${String(val)})…`,
    });

    const left = visit(val - 1, node.id);
    const right = visit(val - 2, node.id);
    const result = left + right;
    memo[val] = result;
    node.result = result;
    steps.push({
      type: "computed",
      nodeId: node.id,
      val,
      result,
      memo: { ...memo },
      message: `fib(${String(val)}) = ${String(left)} + ${String(right)} = ${String(result)}`,
    });
    return result;
  }

  visit(n, -1);
  return { steps, nodes };
}

export interface FibView {
  step: FibStep | null;
  visibleIds: Set<number>;
  currentId: number | null;
  memo: Record<number, number>;
  prevMemo: Record<number, number>;
}

function visibleStepIds(steps: FibStep[], clamped: number): Set<number> {
  const ids = new Set<number>();
  for (let i = 0; i < clamped; i += 1) {
    const step = steps[i];
    if (step) ids.add(step.nodeId);
  }
  return ids;
}

/** The slice of a run visible after `current` steps, for incremental reveal. */
export function deriveFibView(run: FibRun | null, current: number): FibView {
  const steps = run?.steps ?? [];
  const clamped = Math.min(current, steps.length);
  const visibleIds = visibleStepIds(steps, clamped);
  const step = clamped > 0 ? steps[clamped - 1] : undefined;
  if (!step) {
    return { step: null, visibleIds, currentId: null, memo: {}, prevMemo: {} };
  }
  const prev = clamped > 1 ? steps[clamped - 2] : undefined;
  return {
    step,
    visibleIds,
    currentId: step.nodeId,
    memo: step.memo,
    prevMemo: prev?.memo ?? {},
  };
}

function childrenOf(nodes: FibNode[], id: number): number[] {
  return nodes.filter((node) => node.parentId === id).map((node) => node.id);
}

export function layoutFib(nodes: FibNode[]): Map<number, Point> {
  const positions = new Map<number, Point>();
  let nextX = 0;

  function place(id: number): void {
    const kids = childrenOf(nodes, id);
    const firstId = kids[0];
    const lastId = kids[kids.length - 1];
    if (firstId === undefined || lastId === undefined) {
      positions.set(id, { x: nextX, y: 0 });
      nextX += 1;
      return;
    }
    for (const kid of kids) place(kid);
    const first = positions.get(firstId);
    const last = positions.get(lastId);
    const x = first && last ? (first.x + last.x) / 2 : nextX;
    positions.set(id, { x, y: 0 });
  }

  function setDepth(id: number, depth: number): void {
    const point = positions.get(id);
    if (point) point.y = depth;
    for (const kid of childrenOf(nodes, id)) setDepth(kid, depth + 1);
  }

  if (nodes.length > 0) {
    place(0);
    setDepth(0, 0);
  }
  return positions;
}
