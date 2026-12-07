"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const links = [
  { href: "/browse/", label: "Browse" },
  { href: "/about/", label: "About" },
];

/**
 * Whether `pathname` is inside the section at `href`. Accepts `null` because
 * Next types `usePathname()` as nullable when a `pages/` directory exists.
 */
export function isCurrentSection(pathname: string | null, href: string) {
  return pathname?.startsWith(href.replace(/\/$/, "")) ?? false;
}

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary">
      <ul className="flex items-center gap-1">
        {links.map((link) => {
          const current = isCurrentSection(pathname, link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 items-center rounded-lg px-3 text-sm text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  current && "bg-accent text-foreground",
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
