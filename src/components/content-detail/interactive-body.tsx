import { Puzzle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { widgetRegistry } from "@/widgets/registry";
import { Widget } from "@/widgets/Widget";

interface InteractiveBodyProps {
  widgetKey: string;
  data: unknown;
}

/**
 * The body of a data-driven item (quiz, itinerary): its registered widget, fed
 * the validated content item. An item whose widget has not been registered
 * yet gets a calm empty state rather than the widget error boundary.
 */
export function InteractiveBody({
  widgetKey,
  data,
}: InteractiveBodyProps): ReactNode {
  if (widgetKey in widgetRegistry) {
    return <Widget widgetKey={widgetKey} data={data} />;
  }
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-6 text-base">
      <Puzzle className="size-5 text-muted-foreground" aria-hidden />
      <p>This interactive piece is not available yet.</p>
      <Button asChild variant="outline" size="lg">
        <Link href="/browse/">Browse everything</Link>
      </Button>
    </div>
  );
}
