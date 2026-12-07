import { z } from "zod";

/*
  The slice of the itinerary content item this widget reads. It arrives from
  the detail page as `unknown` (widget contract), so it is validated here. The
  content schema itself lives behind the server-only `@/content` barrel, which a
  client widget cannot import at runtime.
*/
const ratingSchema = z.object({ score: z.number(), reviews: z.number() });

const itineraryDataSchema = z.object({
  tripDate: z.string().optional(),
  notice: z.object({ title: z.string(), body: z.string() }).optional(),
  stops: z
    .array(
      z.object({
        name: z.string().min(1),
        shortName: z.string().optional(),
        time: z.string().optional(),
        kind: z.enum(["drive", "stop", "cafe", "hotel"]),
        notes: z.string().optional(),
        area: z.string().optional(),
        duration: z.string().optional(),
        address: z.string().optional(),
        mapsQuery: z.string().optional(),
        rating: ratingSchema.optional(),
        extras: z.array(z.string()).default([]),
        backup: z
          .object({
            name: z.string(),
            address: z.string(),
            mapsQuery: z.string(),
            rating: ratingSchema.optional(),
          })
          .optional(),
      }),
    )
    .min(1),
});

export type ItineraryData = z.infer<typeof itineraryDataSchema>;
export type ItineraryStop = ItineraryData["stops"][number];
export type ItineraryRating = z.infer<typeof ratingSchema>;

export function parseItineraryData(data: unknown): ItineraryData | null {
  const parsed = itineraryDataSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}
