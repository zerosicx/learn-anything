import {
  Brain,
  HeartHandshake,
  LayoutGrid,
  Rocket,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

/*
  Result icons are named in content (lucide kebab-case). Explicit imports keep
  the widget bundle to the four archetype icons rather than the whole set.
*/
const ICONS: Record<string, LucideIcon> = {
  "layout-grid": LayoutGrid,
  brain: Brain,
  "heart-handshake": HeartHandshake,
  rocket: Rocket,
};

export function resultIcon(name: string): LucideIcon {
  return ICONS[name] ?? Sparkles;
}
