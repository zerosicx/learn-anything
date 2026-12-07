"use client";

import {
  BedDouble,
  Car,
  Coffee,
  MapPin,
  Star,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { ItineraryRating, ItineraryStop } from "./itinerary-data";
import { directionsUrl } from "./itinerary-model";

type StopKind = ItineraryStop["kind"];

const KIND_ICON: Record<StopKind, LucideIcon> = {
  drive: Car,
  stop: MapPin,
  cafe: Coffee,
  hotel: BedDouble,
};

const KIND_ACCENT: Record<StopKind, { fill: string; border: string }> = {
  drive: { fill: "bg-slate-400", border: "border-t-slate-400" },
  stop: { fill: "bg-violet-600", border: "border-t-violet-600" },
  cafe: { fill: "bg-orange-400", border: "border-t-orange-400" },
  hotel: { fill: "bg-emerald-600", border: "border-t-emerald-600" },
};

interface KindMarkerProps {
  kind: StopKind;
  className?: string;
}

/** The colour dot that ties a stop to its jump button and timeline marker. */
export function KindMarker({ kind, className }: KindMarkerProps): ReactNode {
  return (
    <span
      aria-hidden
      data-kind={kind}
      className={cn("rounded-full", KIND_ACCENT[kind].fill, className)}
    />
  );
}

function Rating({ rating }: { rating: ItineraryRating }): ReactNode {
  return (
    <span className="inline-flex items-center gap-1">
      <Star className="size-4 text-muted-foreground" aria-hidden />
      <span className="font-medium">{rating.score.toFixed(1)}</span>
      <span className="text-muted-foreground">
        {`(${rating.reviews.toLocaleString("en-AU")} reviews)`}
      </span>
    </span>
  );
}

function Directions({ query, label }: { query: string; label: string }) {
  return (
    <Button asChild size="lg">
      <a href={directionsUrl(query)} target="_blank" rel="noreferrer">
        {label}
      </a>
    </Button>
  );
}

function Backup({ backup }: { backup: NonNullable<ItineraryStop["backup"]> }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="lg"
        aria-expanded={open}
        aria-controls="backup-panel"
        onClick={() => {
          setOpen((value) => !value);
        }}
      >
        Backup cafe
      </Button>
      {open ? (
        <div
          id="backup-panel"
          className="flex w-full flex-col items-start gap-2 border-t border-dashed border-border pt-4 text-sm"
        >
          <p className="font-semibold">{backup.name}</p>
          <p className="text-muted-foreground">{backup.address}</p>
          {backup.rating ? <Rating rating={backup.rating} /> : null}
          <a
            href={directionsUrl(backup.mapsQuery)}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary underline underline-offset-4"
          >
            {`Get directions to ${backup.name}`}
          </a>
        </div>
      ) : null}
    </>
  );
}

interface ItineraryStopCardProps {
  stop: ItineraryStop;
  id: string;
  isActive: boolean;
}

export function ItineraryStopCard({
  stop,
  id,
  isActive,
}: ItineraryStopCardProps): ReactNode {
  const Icon = KIND_ICON[stop.kind];
  return (
    <li
      id={id}
      data-kind={stop.kind}
      data-active={isActive}
      className="relative scroll-mt-32"
    >
      <KindMarker
        kind={stop.kind}
        className={cn(
          "absolute top-6 -left-8 hidden size-4 border-4 border-background transition-transform motion-reduce:transition-none sm:block",
          isActive && "scale-125",
        )}
      />
      <article
        className={cn(
          "flex flex-col gap-4 rounded-xl border border-t-4 border-border bg-card p-6",
          KIND_ACCENT[stop.kind].border,
        )}
      >
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <Icon className="mt-1 size-4 text-muted-foreground" aria-hidden />
            <div>
              <h3 className="text-lg font-semibold tracking-tight">
                {stop.name}
              </h3>
              {stop.area ? (
                <p className="text-sm text-muted-foreground">{stop.area}</p>
              ) : null}
            </div>
          </div>
          {stop.time ? (
            <span className="rounded-full border border-border px-3 py-1 font-mono text-xs">
              {stop.time}
            </span>
          ) : null}
        </header>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {stop.duration ? <span>{stop.duration}</span> : null}
          {stop.rating ? <Rating rating={stop.rating} /> : null}
        </div>
        {stop.address ? (
          <p className="text-sm text-muted-foreground">{stop.address}</p>
        ) : null}
        {stop.notes ? <p className="text-base">{stop.notes}</p> : null}
        {stop.extras.length > 0 ? (
          <ul className="flex list-disc flex-col gap-1 pl-6 text-sm">
            {stop.extras.map((extra) => (
              <li key={extra}>{extra}</li>
            ))}
          </ul>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {stop.mapsQuery ? (
            <Directions query={stop.mapsQuery} label="Get directions" />
          ) : null}
          {stop.backup ? <Backup backup={stop.backup} /> : null}
        </div>
      </article>
    </li>
  );
}
