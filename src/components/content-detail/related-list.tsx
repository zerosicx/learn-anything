import Link from "next/link";
import type { ReactNode } from "react";

import type { ContentSummary } from "@/content";

import { FormatLabel } from "./format-label";

export function RelatedList({ items }: { items: ContentSummary[] }): ReactNode {
  if (items.length === 0) return null;
  return (
    <section className="mt-12 border-t border-border pt-12 md:mt-16 md:pt-16">
      <h2 className="text-2xl font-semibold tracking-tight">Related</h2>
      <ul className="mt-8 flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={`${item.category}/${item.slug}`}>
            <Link
              href={`/${item.category}/${item.slug}/`}
              className="group flex flex-col gap-2 py-4"
            >
              <span className="text-lg font-medium transition-colors group-hover:text-primary">
                {item.title}
              </span>
              <FormatLabel format={item.format} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
