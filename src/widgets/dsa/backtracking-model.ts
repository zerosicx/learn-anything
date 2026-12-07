/*
  Pure model for the Backtracking visualiser (Chapter 10): generating every
  subset of a small set. Produces the full step sequence of the recursion
  (collect a subset, choose an element, un-choose on the way back) so the
  component can walk through it. Kept free of React and unit-testable.
*/

const BACKTRACKING_INPUT: readonly number[] = [1, 2, 3];

export type BacktrackingStep =
  | { type: "collect"; path: number[]; collected: number[][] }
  | { type: "choose"; path: number[]; collected: number[][]; value: number }
  | { type: "unchoose"; path: number[]; collected: number[][]; value: number };

export function generateSubsetSteps(
  input: readonly number[] = BACKTRACKING_INPUT,
): BacktrackingStep[] {
  const steps: BacktrackingStep[] = [];
  const collected: number[][] = [];

  function snapshotCollected(): number[][] {
    return collected.map((subset) => [...subset]);
  }

  function backtrack(start: number, path: number[]): void {
    collected.push([...path]);
    steps.push({
      type: "collect",
      path: [...path],
      collected: snapshotCollected(),
    });

    for (let i = start; i < input.length; i++) {
      const value = input[i];
      if (value === undefined) continue;
      path.push(value);
      steps.push({
        type: "choose",
        path: [...path],
        collected: snapshotCollected(),
        value,
      });
      backtrack(i + 1, path);
      path.pop();
      steps.push({
        type: "unchoose",
        path: [...path],
        collected: snapshotCollected(),
        value,
      });
    }
  }

  backtrack(0, []);
  return steps;
}

export interface DecisionNode {
  key: string;
  path: number[];
  parentKey: string | null;
  /** Horizontal slot (leaves increment it; parents centre over children). */
  x: number;
  depth: number;
}

/**
 * The full subset decision tree, laid out left-to-right. Every subset is a
 * node; a node's parent is its path without the last element. The component
 * reveals nodes as the walk reaches them.
 */
export function decisionTreeLayout(
  input: readonly number[] = BACKTRACKING_INPUT,
): DecisionNode[] {
  const nodes: DecisionNode[] = [];
  let nextX = 0;

  function walk(
    start: number,
    path: number[],
    parentKey: string | null,
  ): DecisionNode {
    const node: DecisionNode = {
      key: path.join(","),
      path: [...path],
      parentKey,
      x: 0,
      depth: path.length,
    };
    nodes.push(node);

    const children: DecisionNode[] = [];
    for (let i = start; i < input.length; i++) {
      const value = input[i];
      if (value === undefined) continue;
      path.push(value);
      children.push(walk(i + 1, path, node.key));
      path.pop();
    }

    if (children.length === 0) {
      node.x = nextX;
      nextX += 1;
    } else {
      const first = children[0];
      const last = children[children.length - 1];
      node.x = ((first?.x ?? 0) + (last?.x ?? 0)) / 2;
    }
    return node;
  }

  walk(0, [], null);
  return nodes;
}

export function backtrackingStatus(step: BacktrackingStep | null): string {
  if (!step) return "Press Generate to walk the decision tree.";
  if (step.type === "collect") {
    return `Collected subset [${step.path.join(", ")}]`;
  }
  if (step.type === "choose") {
    return `Choose ${String(step.value)} → path [${step.path.join(", ")}]`;
  }
  return `Un-choose ${String(step.value)} → path [${step.path.join(", ")}]`;
}
