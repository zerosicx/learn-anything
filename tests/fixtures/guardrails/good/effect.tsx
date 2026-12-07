import { useSanctionedEffect } from "@/lib/effects/use-sanctioned-effect";

export function Good() {
  useSanctionedEffect(() => {
    // sanctioned external-system sync
  }, []);
  return null;
}
