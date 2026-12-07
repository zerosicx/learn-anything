import Link from "next/link";

import { SearchCommand } from "@/components/search/SearchCommand";

import { Container } from "./Container";
import { LogoMark } from "./Logo";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <Container className="flex h-16 items-center gap-4">
        <Link
          href="/"
          aria-label="Learn Anything home"
          className="flex items-center gap-2 rounded-lg text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LogoMark />
          <span className="hidden font-display text-lg font-semibold tracking-tight text-foreground sm:inline">
            Learn Anything
          </span>
        </Link>
        <NavLinks />
        <div className="ml-auto flex items-center gap-2">
          <SearchCommand className="h-10 rounded-lg focus-visible:ring-2 focus-visible:ring-ring" />
          <ThemeToggle />
        </div>
      </Container>
    </header>
  );
}
