import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import type { ChapterRef } from "@/lib/content-detail/series-navigation";
import { cn } from "@/lib/utils";

interface ChapterNavProps {
  /** The series hub path, e.g. "/software-engineering/dsa". */
  basePath: string;
  previous: ChapterRef | null;
  next: ChapterRef | null;
}

function ChapterLink({
  href,
  label,
  title,
  direction,
}: {
  href: string;
  label: string;
  title: string;
  direction: "previous" | "next";
}): ReactNode {
  const Arrow = direction === "previous" ? ArrowLeft : ArrowRight;
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-4 rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary",
        direction === "next" && "flex-row-reverse",
      )}
    >
      <Arrow
        className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
        aria-hidden
      />
      <span className="flex flex-1 flex-col gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-lg font-semibold">{title}</span>
      </span>
    </Link>
  );
}

export function ChapterNav({
  basePath,
  previous,
  next,
}: ChapterNavProps): ReactNode {
  return (
    <nav
      aria-label="Chapters"
      className={cn("mt-12 grid gap-4", previous && next && "sm:grid-cols-2")}
    >
      {previous ? (
        <ChapterLink
          href={`${basePath}/${previous.slug}/`}
          label="Previous chapter"
          title={previous.title}
          direction="previous"
        />
      ) : null}
      {next ? (
        <ChapterLink
          href={`${basePath}/${next.slug}/`}
          label="Next chapter"
          title={next.title}
          direction="next"
        />
      ) : null}
    </nav>
  );
}
