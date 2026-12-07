import { useState } from "react";

export function Bad({ cond }: { cond: boolean }) {
  if (cond) {
    const [value] = useState(0);
    return <span>{value}</span>;
  }
  return null;
}
