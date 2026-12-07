import type { ReactNode } from "react";

import type { Heading } from "@/lib/mdx/headings";

export function TableOfContents({
  headings,
}: {
  headings: Heading[];
}): ReactNode {
  if (headings.length === 0) return null;
  return (
    <nav aria-label="On this page" className="flex flex-col gap-2 text-sm">
      <p className="font-medium">On this page</p>
      <ul className="flex flex-col gap-2 border-l border-border">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className="-ml-px block border-l border-transparent pl-3 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
