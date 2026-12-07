import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface FilterChipProps {
  href: string;
  label: string;
  /** Omit to render a plain link with no count. */
  count?: number;
  selected?: boolean;
  /** Tags render as full pills; topics and formats as 8px chips. */
  pill?: boolean;
  icon?: ReactNode;
}

/** A browse facet option. Unselected options with nothing to show are inert. */
export function FilterChip({
  href,
  label,
  count,
  selected = false,
  pill = false,
  icon,
}: FilterChipProps) {
  const className = cn(
    "inline-flex h-8 items-center gap-2 border px-3 text-sm transition duration-150 ease-out",
    pill ? "rounded-full" : "rounded-lg",
  );
  const content = (
    <>
      {icon}
      {label}
      {count !== undefined && (
        <>
          {" "}
          <span
            className={cn(
              "tabular-nums",
              selected ? "text-primary-foreground/80" : "text-muted-foreground",
            )}
          >
            {count}
          </span>
        </>
      )}
    </>
  );

  if (count === 0 && !selected) {
    return (
      <span
        aria-disabled="true"
        className={cn(className, "bg-card text-muted-foreground opacity-60")}
      >
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      scroll={false}
      aria-current={selected ? "true" : undefined}
      className={cn(
        className,
        "outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-97",
        selected
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-card text-foreground hover:bg-accent",
      )}
    >
      {content}
    </Link>
  );
}
