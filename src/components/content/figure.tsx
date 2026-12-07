import type { ReactNode } from "react";

interface FigureProps {
  caption?: string;
  children: ReactNode;
}

/** A framed diagram, image or table with an optional caption. */
export function Figure({ caption, children }: FigureProps): ReactNode {
  return (
    <figure className="my-8 flex flex-col gap-2">
      <div className="overflow-x-auto rounded-2xl border border-border bg-card p-6">
        {children}
      </div>
      {caption ? (
        <figcaption className="text-sm text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
