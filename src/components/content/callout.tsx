import { Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

interface CalloutProps {
  title?: string;
  tone?: "note" | "warning";
  children: ReactNode;
}

/** An aside for a tip, caveat or key idea inside prose. */
export function Callout({
  title,
  tone = "note",
  children,
}: CalloutProps): ReactNode {
  const Icon = tone === "warning" ? TriangleAlert : Info;
  return (
    <aside
      role="note"
      data-tone={tone}
      className="my-8 flex gap-3 rounded-xl border border-border bg-muted p-6 text-base leading-7"
    >
      <Icon
        className="mt-1 size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <div className="flex flex-col gap-2">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className="text-muted-foreground">{children}</div>
      </div>
    </aside>
  );
}
