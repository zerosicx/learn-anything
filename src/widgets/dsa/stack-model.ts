/*
  Pure state model for the Stack visualiser (Chapter 3). A last-in-first-out
  stack with push/pop/peek. Kept free of React so the transitions are
  unit-testable; the component is a thin shell over these functions.
*/

export const STACK_SEED: readonly number[] = [42, 17, 8];
export const MIN_VALUE = 0;
export const MAX_VALUE = 99;

export interface StackModel {
  /** Elements from bottom (index 0) to top (last index). */
  values: number[];
  /** True immediately after a push, so the top block can animate in. */
  justPushed: boolean;
}

function clamp(value: number): number {
  return Math.max(MIN_VALUE, Math.min(MAX_VALUE, Math.round(value)));
}

export function createStackModel(): StackModel {
  return { values: [...STACK_SEED], justPushed: false };
}

export function pushStack(model: StackModel, value: number): StackModel {
  return { values: [...model.values, clamp(value)], justPushed: true };
}

export function popStack(model: StackModel): StackModel {
  if (model.values.length === 0) {
    return { ...model, justPushed: false };
  }
  return { values: model.values.slice(0, -1), justPushed: false };
}

export function resetStack(): StackModel {
  return createStackModel();
}

/** Index of the top element, or null when empty. */
export function topIndex(model: StackModel): number | null {
  return model.values.length === 0 ? null : model.values.length - 1;
}

export function stackStatus(model: StackModel): string {
  const size = model.values.length;
  if (size === 0) return "Size: 0 · stack is empty";
  const top = model.values[size - 1];
  return `Size: ${String(size)} · top ${String(top)} · peek() → ${String(top)}`;
}
