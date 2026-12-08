"use client";

import { Command } from "cmdk";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useSanctionedEffect } from "@/lib/effects/use-sanctioned-effect";
import {
  loadSearchClient,
  type SearchClient,
  type SearchDocument,
} from "@/lib/search/search-client";
import { getCategories } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

type IndexState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; client: SearchClient }
  | { status: "error" };

interface SearchCommandProps {
  className?: string;
  /** Overrides how the index is fetched; defaults to the base-path-aware loader. */
  loadClient?: () => Promise<SearchClient>;
}

const categories = getCategories();

/** Loads the index lazily, once, the first time the palette is about to open. */
function useSearchIndex(loadClient: () => Promise<SearchClient>) {
  const [index, setIndex] = useState<IndexState>({ status: "idle" });

  function ensureIndex(): void {
    if (index.status !== "idle") return;
    setIndex({ status: "loading" });
    loadClient().then(
      (client) => setIndex({ status: "ready", client }),
      () => setIndex({ status: "error" }),
    );
  }

  return { index, ensureIndex };
}

/*
  Self-contained ⌘K palette. Mount `<SearchCommand />` anywhere (e.g. the
  header); it renders its own trigger button and the dialog. There is no
  open/close animation, so it appears instantly and needs no reduced-motion
  branch.
*/
export function SearchCommand({
  className,
  loadClient = () => loadSearchClient(),
}: SearchCommandProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | undefined>(undefined);

  const { index, ensureIndex } = useSearchIndex(loadClient);

  function changeOpen(next: boolean): void {
    setOpen(next);
    if (next) ensureIndex();
  }

  useSanctionedEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((current) => !current);
        ensureIndex();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  function choose(doc: SearchDocument): void {
    setOpen(false);
    router.push(doc.href);
  }

  const results =
    index.status === "ready" ? index.client.search(query, { category }) : [];

  return (
    <>
      <button
        type="button"
        onClick={() => changeOpen(true)}
        onPointerEnter={ensureIndex}
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          className,
        )}
      >
        <Search className="size-4" aria-hidden />
        <span className="sr-only sm:not-sr-only">Search</span>
        <kbd
          aria-hidden
          className="hidden rounded border bg-muted px-1.5 font-mono text-xs sm:inline"
        >
          ⌘K
        </kbd>
      </button>
      <Command.Dialog
        open={open}
        onOpenChange={changeOpen}
        label="Search"
        shouldFilter={false}
        overlayClassName="fixed inset-0 z-50 bg-black/50"
        contentClassName="fixed left-1/2 top-[15%] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg"
      >
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <Command.Input
            value={query}
            onValueChange={setQuery}
            placeholder="Search articles, quizzes, trips…"
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <CategoryFilter selected={category} onChange={setCategory} />
        <Command.List className="max-h-80 overflow-y-auto p-1.5">
          <SearchResults
            status={index.status}
            results={results}
            onChoose={choose}
          />
        </Command.List>
      </Command.Dialog>
    </>
  );
}

interface SearchResultsProps {
  status: IndexState["status"];
  results: SearchDocument[];
  onChoose: (doc: SearchDocument) => void;
}

function SearchResults({ status, results, onChoose }: SearchResultsProps) {
  if (status === "error") {
    return (
      <p className="px-3 py-6 text-center text-sm text-muted-foreground">
        Couldn’t load search. Please try again later.
      </p>
    );
  }
  if (status !== "ready") {
    return (
      <p className="px-3 py-6 text-center text-sm text-muted-foreground">
        Loading…
      </p>
    );
  }
  if (results.length === 0) {
    return (
      <p className="px-3 py-6 text-center text-sm text-muted-foreground">
        No results found.
      </p>
    );
  }
  return results.map((doc) => (
    <Command.Item
      key={doc.id}
      value={doc.id}
      onSelect={() => onChoose(doc)}
      className="flex cursor-pointer flex-col gap-0.5 rounded-md px-3 py-2 text-sm aria-selected:bg-accent aria-selected:text-accent-foreground"
    >
      <span className="font-medium">{doc.title}</span>
      <span className="line-clamp-1 text-xs text-muted-foreground">
        {doc.description}
      </span>
    </Command.Item>
  ));
}

interface CategoryFilterProps {
  selected: string | undefined;
  onChange: (category: string | undefined) => void;
}

function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-1.5 border-b px-3 py-2">
      {categories.map((item) => (
        <button
          key={item.slug}
          type="button"
          aria-pressed={selected === item.slug}
          onClick={() =>
            onChange(selected === item.slug ? undefined : item.slug)
          }
          className="rounded-full border px-3 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-accent aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
