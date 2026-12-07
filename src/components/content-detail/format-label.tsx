import {
  BookOpen,
  Library,
  MousePointerClick,
  PlayCircle,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import type { ContentFormat } from "@/content";
import { formatLabel } from "@/lib/content-detail/labels";
import { cn } from "@/lib/utils";

const FORMAT_ICONS: Record<ContentFormat, LucideIcon> = {
  tutorial: BookOpen,
  video: PlayCircle,
  resource: Library,
  interactive: MousePointerClick,
};

/** A line icon plus the format name. Only "Interactive" uses the primary colour. */
export function FormatLabel({ format }: { format: ContentFormat }): ReactNode {
  const Icon = FORMAT_ICONS[format];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-sm font-medium",
        format === "interactive" ? "text-primary" : "text-muted-foreground",
      )}
    >
      <Icon className="size-4" aria-hidden />
      {formatLabel(format)}
    </span>
  );
}
