import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { FormatIcon } from "@/components/content/taxonomy-icons";
import { TopicList } from "@/components/content/TopicList";
import { Page } from "@/components/layout/Container";
import { PageHeader, SectionHeader } from "@/components/layout/Headings";
import { SOURCE_URL } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import { listPublished } from "@/lib/published-content";
import { formatCountsFrom } from "@/lib/taxonomy";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const items = await listPublished();
  return (
    <Page className="grid lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-8">
        <PageHeader title="Hi, I’m Hannah.">
          <div className="max-w-prose text-lg leading-8">
            <p>
              I’m a software engineer who likes explaining things. Learn
              Anything started as a folder of notes: a data structures guide I
              wrote while preparing for interviews, a state machine primer for
              work, and a food reference I kept coming back to.
            </p>
            <p className="mt-4">
              Friends kept asking for the links, so I made them a proper home.
              Everything here is free. If something is confusing, that’s my job
              to fix, not yours.
            </p>
          </div>
        </PageHeader>

        <ul
          aria-label="Content by format"
          className="mt-12 grid grid-cols-2 gap-6 border-y py-6 sm:grid-cols-4"
        >
          {formatCountsFrom(items).map(({ format, count }) => (
            <li key={format.slug}>
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <FormatIcon format={format.slug} className="size-4" />
                <span>{`${format.label}s`}</span>
              </span>
              <span className="mt-2 block font-display text-3xl font-semibold tracking-tight tabular-nums">
                {count}
              </span>
            </li>
          ))}
        </ul>

        <section aria-labelledby="find-heading" className="mt-12">
          <SectionHeader id="find-heading" title="What you’ll find" />
          <div className="mt-8">
            <TopicList items={items} />
          </div>
        </section>

        <div className="mt-12 flex flex-wrap gap-2">
          <Button asChild size="lg">
            <Link href="/browse/">Start browsing</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={SOURCE_URL}>
              Source on GitHub
              <ArrowUpRight aria-hidden />
            </a>
          </Button>
        </div>
      </div>
    </Page>
  );
}
