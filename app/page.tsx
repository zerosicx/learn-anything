import { ArrowRight, Compass, Sparkles } from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <span className="flex items-center gap-2 font-semibold tracking-tight">
            <Sparkles className="size-5 text-primary" aria-hidden />
            Learn Anything
          </span>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-6 py-20 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-sm text-muted-foreground">
          <Compass className="size-4 text-primary" aria-hidden />
          A fresh foundation
        </span>

        <h1 className="mt-6 max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Everything worth learning, explained from first principles.
        </h1>

        <p className="mt-5 max-w-2xl text-pretty text-lg text-muted-foreground">
          This is the new scaffold for the Learn Anything platform — themed,
          type-safe, and static-export ready. Content, search, and the
          interactive visualisers land in the packages that follow.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg">
            Start exploring
            <ArrowRight className="size-4" aria-hidden />
          </Button>
          <Button size="lg" variant="outline">
            About the project
          </Button>
        </div>

        <div className="mt-16 grid w-full gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-border bg-card p-6 text-left text-card-foreground shadow-xs"
            >
              <h2 className="font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto w-full max-w-5xl px-6 py-8 text-sm text-muted-foreground">
          Built with Next.js, TypeScript, and Tailwind — ready for GitHub Pages.
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    title: "First-principles prose",
    description:
      "Articles and series authored in MDX, highlighted at build time, typed end to end.",
  },
  {
    title: "Interactive visualisers",
    description:
      "DSA walkthroughs, a work-style quiz, and a trip itinerary plug into one widget registry.",
  },
  {
    title: "Fast client-side search",
    description:
      "A build-time index and a ⌘K command palette make every topic a keystroke away.",
  },
];
