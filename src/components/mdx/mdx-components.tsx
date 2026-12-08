import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { Callout } from "@/components/content/callout";
import { Figure } from "@/components/content/figure";
import { cn } from "@/lib/utils";
import { Widget } from "@/widgets/Widget";

const LINK =
  "font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary";

function Anchor({ href = "", children, ...rest }: ComponentProps<"a">) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={LINK}>
        {children}
      </Link>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a
      {...rest}
      href={href}
      className={LINK}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

/** Inline code only; fenced blocks arrive pre-highlighted with data-language. */
function Code({ className, ...rest }: ComponentProps<"code">): ReactNode {
  const isBlock = "data-language" in rest;
  return (
    <code
      {...rest}
      className={cn(
        "font-mono",
        !isBlock && "rounded-sm bg-muted px-1 text-base",
        className,
      )}
    />
  );
}

/**
 * Maps MDX output to the design system. Headings start at h2 because the page
 * header owns the h1. `Callout`, `Figure` and `Widget` are available to every
 * MDX author without an import.
 */
export const mdxComponents = {
  h2: (props: ComponentProps<"h2">) => (
    <h2
      {...props}
      className="mt-12 mb-2 scroll-mt-16 text-2xl font-semibold tracking-tight"
    />
  ),
  h3: (props: ComponentProps<"h3">) => (
    <h3
      {...props}
      className="mt-8 mb-2 scroll-mt-16 text-lg font-semibold tracking-tight"
    />
  ),
  p: (props: ComponentProps<"p">) => <p {...props} className="mb-4" />,
  a: Anchor,
  ul: (props: ComponentProps<"ul">) => (
    <ul {...props} className="mb-4 flex list-disc flex-col gap-2 pl-6" />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol {...props} className="mb-4 flex list-decimal flex-col gap-2 pl-6" />
  ),
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      {...props}
      className="my-8 border-l-2 border-border pl-4 text-muted-foreground"
    />
  ),
  hr: () => <hr className="my-12 border-border" />,
  table: (props: ComponentProps<"table">) => (
    <div
      // Focusable so keyboard users can scroll a table wider than the screen.
      tabIndex={0}
      className="my-8 overflow-x-auto rounded-xl border border-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <table {...props} className="w-full border-collapse text-sm" />
    </div>
  ),
  th: (props: ComponentProps<"th">) => (
    <th
      {...props}
      className="border-b border-border bg-muted px-4 py-2 text-left font-semibold"
    />
  ),
  td: (props: ComponentProps<"td">) => (
    <td {...props} className="border-b border-border px-4 py-2 align-top" />
  ),
  code: Code,
  pre: (props: ComponentProps<"pre">) => (
    <pre
      {...props}
      className="my-8 overflow-x-auto rounded-2xl p-6 text-sm leading-6"
    />
  ),
  Callout,
  Figure,
  Widget,
};
