import { reaction } from "mobx";

export function setup(): void {
  reaction(
    () => 1,
    () => {
      // react to change
    },
  );
}
