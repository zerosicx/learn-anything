import type { ReactNode } from "react";

import type { Heading } from "@/lib/mdx/headings";
import { cn } from "@/lib/utils";

import { TableOfContents } from "./table-of-contents";

interface DetailLayoutProps {
  header: ReactNode;
  headings: Heading[];
  children: ReactNode;
  /** Chapter navigation and related items, below the body. */
  footer?: ReactNode;
}

/**
 * The unified detail page frame: header, then the body beside a sticky
 * "On this page" list on wide screens. Bodies without headings use the full
 * width.
 */
export function DetailLayout({
  header,
  headings,
  children,
  footer,
}: DetailLayoutProps): ReactNode {
  const hasToc = headings.length > 0;
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-16">
      {header}
      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {hasToc ? (
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-16 -mt-8 pt-8">
              <TableOfContents headings={headings} />
            </div>
          </aside>
        ) : null}
        <div
          className={cn(
            "max-w-prose min-w-0 text-lg",
            hasToc ? "lg:col-span-9" : "lg:col-span-12",
          )}
        >
          <article className="leading-8">{children}</article>
          {footer}
        </div>
      </div>
    </main>
  );
}
