import type { ReactNode } from "react";

import { FormatIcon } from "@/components/content/taxonomy-icons";
import type { ContentFormat } from "@/content";
import { formatLabel } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

/** A line icon plus the format name. Only "Interactive" uses the primary colour. */
export function FormatLabel({ format }: { format: ContentFormat }): ReactNode {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-sm font-medium",
        format === "interactive" ? "text-primary" : "text-muted-foreground",
      )}
    >
      <FormatIcon format={format} className="size-4" />
      {formatLabel(format)}
    </span>
  );
}
