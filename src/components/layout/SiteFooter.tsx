import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Container } from "./Container";

export const SOURCE_URL = "https://github.com/zerosicx/learn-anything";

const linkClass =
  "inline-flex h-8 items-center gap-2 rounded-lg text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <Container className="flex flex-col gap-4 py-12 text-sm md:flex-row md:items-center md:justify-between md:py-16">
        <p className="max-w-sm text-muted-foreground">
          <span className="font-medium text-foreground">Learn Anything</span> is
          a free library of tutorials, videos and interactive pages, written by
          Hannah.
        </p>
        <ul className="flex items-center gap-6">
          <li>
            <Link href="/browse/" className={linkClass}>
              Browse
            </Link>
          </li>
          <li>
            <Link href="/about/" className={linkClass}>
              About
            </Link>
          </li>
          <li>
            <a href={SOURCE_URL} className={linkClass}>
              GitHub
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </li>
        </ul>
      </Container>
    </footer>
  );
}
