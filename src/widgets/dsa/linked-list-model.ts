/*
  Pure state model for the Linked List visualiser (Chapter 6). A singly linked
  list supporting append, prepend and delete-by-value. Kept free of React so the
  transitions and the delete outcome are unit-testable; the component is a thin
  shell over these functions.
*/

export const LINKED_LIST_SEED: readonly number[] = [4, 7, 1, 9];
export const MIN_VALUE = 0;
export const MAX_VALUE = 99;

/** The result of the most recent operation, for the status line. */
export type LinkedListAction =
  | { type: "none" }
  | { type: "appended"; value: number }
  | { type: "prepended"; value: number }
  | { type: "deleted"; value: number }
  | { type: "not-found"; value: number };

export interface LinkedListModel {
  nodes: number[];
  lastAction: LinkedListAction;
}

function clamp(value: number): number {
  return Math.max(MIN_VALUE, Math.min(MAX_VALUE, Math.round(value)));
}

export function createLinkedListModel(): LinkedListModel {
  return { nodes: [...LINKED_LIST_SEED], lastAction: { type: "none" } };
}

export function appendNode(
  model: LinkedListModel,
  value: number,
): LinkedListModel {
  const v = clamp(value);
  return {
    nodes: [...model.nodes, v],
    lastAction: { type: "appended", value: v },
  };
}

export function prependNode(
  model: LinkedListModel,
  value: number,
): LinkedListModel {
  const v = clamp(value);
  return {
    nodes: [v, ...model.nodes],
    lastAction: { type: "prepended", value: v },
  };
}

/** Remove the first node matching `value`; a no-op (flagged) if absent. */
export function deleteNode(
  model: LinkedListModel,
  value: number,
): LinkedListModel {
  const v = clamp(value);
  const index = model.nodes.indexOf(v);
  if (index === -1) {
    return { nodes: model.nodes, lastAction: { type: "not-found", value: v } };
  }
  const nodes = [
    ...model.nodes.slice(0, index),
    ...model.nodes.slice(index + 1),
  ];
  return { nodes, lastAction: { type: "deleted", value: v } };
}

export function resetLinkedList(): LinkedListModel {
  return createLinkedListModel();
}

export function linkedListStatus(model: LinkedListModel): string {
  const base =
    model.nodes.length === 0
      ? "length 0 · empty list"
      : `length ${String(model.nodes.length)} · [${model.nodes.join(" → ")}]`;
  const action = model.lastAction;
  if (action.type === "deleted")
    return `${base} · deleted ${String(action.value)}`;
  if (action.type === "not-found") {
    return `length ${String(model.nodes.length)} · ${String(action.value)} not found`;
  }
  if (action.type === "appended")
    return `${base} · appended ${String(action.value)}`;
  if (action.type === "prepended") {
    return `${base} · prepended ${String(action.value)}`;
  }
  return base;
}
