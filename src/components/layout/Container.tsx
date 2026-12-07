import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface LayoutProps {
  className?: string;
  children: ReactNode;
}

/** The one page gutter and max width every page, header and footer lines up on. */
export function Container({ className, children }: LayoutProps) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-4 md:px-8", className)}>
      {children}
    </div>
  );
}

/** A page's outer wrapper, so every page title starts at the same height. */
export function Page({ className, children }: LayoutProps) {
  return (
    <Container className={cn("py-12 md:py-16", className)}>
      {children}
    </Container>
  );
}

/** A page section after the first, separated by a hairline and the section rhythm. */
export function Section({
  className,
  children,
  ...props
}: LayoutProps & Omit<ComponentProps<"section">, "className" | "children">) {
  return (
    <section className="border-t" {...props}>
      <Container className={cn("py-12 md:py-16", className)}>
        {children}
      </Container>
    </section>
  );
}
