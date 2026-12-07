import {
  Apple,
  BookOpen,
  CirclePlay,
  CodeXml,
  FileText,
  Folder,
  Map as MapIcon,
  MousePointerClick,
  type LucideIcon,
} from "lucide-react";

import type { ContentFormat } from "@/content";

/** Lucide components for the icon names used in `content/_meta/taxonomy.json`. */
const categoryIcons: Partial<Record<string, LucideIcon>> = {
  "code-xml": CodeXml,
  apple: Apple,
  map: MapIcon,
};

const formatIcons: Record<ContentFormat, LucideIcon> = {
  tutorial: BookOpen,
  video: CirclePlay,
  resource: FileText,
  interactive: MousePointerClick,
};

interface IconProps {
  className?: string;
}

export function CategoryIcon({
  icon,
  className,
}: IconProps & { icon: string }) {
  const Icon = categoryIcons[icon] ?? Folder;
  return <Icon className={className} aria-hidden />;
}

export function FormatIcon({
  format,
  className,
}: IconProps & { format: ContentFormat }) {
  const Icon = formatIcons[format];
  return <Icon className={className} aria-hidden />;
}
