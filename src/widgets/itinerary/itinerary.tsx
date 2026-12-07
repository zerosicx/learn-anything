"use client";

import { Info } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import type { WidgetProps } from "@/widgets/types";

import { parseItineraryData, type ItineraryData } from "./itinerary-data";
import { stopId } from "./itinerary-model";
import { ItineraryStopCard, KindMarker } from "./itinerary-stop";
import { useScrollSpy } from "./use-scroll-spy";

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function jumpTo(id: string): void {
  document.getElementById(id)?.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}

function formatTripDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function Notice({ notice }: { notice: NonNullable<ItineraryData["notice"]> }) {
  return (
    <aside
      role="note"
      className="flex gap-3 rounded-xl border border-border bg-muted p-6 text-base leading-7"
    >
      <Info
        className="mt-1 size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <div className="flex flex-col gap-2">
        <p className="font-semibold">{notice.title}</p>
        <p className="text-muted-foreground">{notice.body}</p>
      </div>
    </aside>
  );
}

interface JumpNavProps {
  trip: ItineraryData;
  active: string | null;
}

function JumpNav({ trip, active }: JumpNavProps) {
  return (
    <nav
      aria-label="Jump to stop"
      className="sticky top-16 z-10 -mx-4 flex gap-2 overflow-x-auto bg-background/90 px-4 py-2 backdrop-blur"
    >
      {trip.stops.map((stop, index) => {
        const id = stopId(index);
        const isActive = active === id;
        return (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={isActive ? "default" : "outline"}
            aria-current={isActive ? "location" : undefined}
            className="h-8 shrink-0 rounded-full"
            onClick={() => {
              jumpTo(id);
            }}
          >
            <KindMarker kind={stop.kind} className="size-2" />
            {stop.shortName ?? stop.name}
          </Button>
        );
      })}
    </nav>
  );
}

function Trip({ trip }: { trip: ItineraryData }): ReactNode {
  const ids = trip.stops.map((_, index) => stopId(index));
  const active = useScrollSpy(ids);
  return (
    <div className="flex flex-col gap-8">
      {trip.tripDate ? (
        <p className="text-sm text-muted-foreground">
          {formatTripDate(trip.tripDate)}
        </p>
      ) : null}
      {trip.notice ? <Notice notice={trip.notice} /> : null}
      <JumpNav trip={trip} active={active} />
      <ol
        aria-label="Stops"
        className="relative flex flex-col gap-4 sm:pl-8 sm:before:absolute sm:before:inset-y-2 sm:before:left-[7px] sm:before:w-0.5 sm:before:rounded-full sm:before:bg-border"
      >
        {trip.stops.map((stop, index) => (
          <ItineraryStopCard
            key={stopId(index)}
            id={stopId(index)}
            stop={stop}
            isActive={active === stopId(index)}
          />
        ))}
      </ol>
    </div>
  );
}

export default function ItineraryWidget({ data }: WidgetProps): ReactNode {
  const trip = parseItineraryData(data);
  if (!trip) {
    return (
      <p role="alert" className="text-base text-muted-foreground">
        This itinerary could not be loaded.
      </p>
    );
  }
  return <Trip trip={trip} />;
}
