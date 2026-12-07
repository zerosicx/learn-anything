// Minimal ambient shim so the mobx-import fixture type-checks without the (never
// installed) mobx package. The guardrail itself bans importing mobx at all.
declare module "mobx" {
  export function reaction(...args: unknown[]): unknown;
  export function autorun(...args: unknown[]): unknown;
}
