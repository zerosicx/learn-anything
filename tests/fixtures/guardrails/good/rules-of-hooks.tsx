import { useState } from "react";

export function Good() {
  const [value] = useState(0);
  return <span>{value}</span>;
}
