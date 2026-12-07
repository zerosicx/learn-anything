import type { ReactNode } from "react";

interface PageHeaderProps {
  title: ReactNode;
  children?: ReactNode;
}

export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header>
      <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
        {title}
      </h1>
      {children !== undefined && (
        <div className="mt-4 text-muted-foreground">{children}</div>
      )}
    </header>
  );
}

interface SectionHeaderProps {
  id: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

/** A section title (`id` labels the section) with optional text and action. */
export function SectionHeader({
  id,
  title,
  description,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2
          id={id}
          className="font-display text-2xl font-semibold tracking-tight"
        >
          {title}
        </h2>
        {description !== undefined && (
          <p className="mt-2 text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
