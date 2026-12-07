import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { browseHref } from "@/components/browse/browse-filters";
import { FilterChip } from "@/components/browse/FilterChip";
import { ContentCard } from "@/components/content/ContentCard";
import { TopicList } from "@/components/content/TopicList";
import { Page, Section } from "@/components/layout/Container";
import { SectionHeader } from "@/components/layout/Headings";
import { Button } from "@/components/ui/button";
import type { ContentSummary } from "@/content";
import { listPublished } from "@/lib/published-content";
import { tagCountsFrom } from "@/lib/taxonomy";
import { Widget } from "@/widgets/Widget";

const POPULAR_TAG_COUNT = 4;
const LATEST_COUNT = 6;
const ARRAY_LESSON_HREF = "/software-engineering/dsa/01-arrays-and-hashing/";

export default async function HomePage() {
  const items = await listPublished();
  return (
    <>
      <Hero items={items} />
      <Section
        aria-labelledby="topics-heading"
        className="grid gap-8 lg:grid-cols-12 lg:gap-12"
      >
        <div className="lg:col-span-4">
          <SectionHeader
            id="topics-heading"
            title="Topics"
            description="Mostly software, with a few detours into food and travel."
          />
        </div>
        <div className="lg:col-span-8">
          <TopicList items={items} />
        </div>
      </Section>
      <Section aria-labelledby="latest-heading">
        <SectionHeader
          id="latest-heading"
          title="Latest"
          action={
            <Button asChild variant="outline" size="lg">
              <Link href="/browse/">
                See everything
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        />
        <ul
          aria-label="Latest"
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.slice(0, LATEST_COUNT).map((item) => (
            <li key={`${item.category}/${item.slug}`}>
              <ContentCard item={item} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

function Hero({ items }: { items: ContentSummary[] }) {
  const popular = tagCountsFrom(items)
    .filter(({ count }) => count > 0)
    .slice(0, POPULAR_TAG_COUNT);

  return (
    <Page className="grid items-center gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h1 className="font-display text-5xl font-bold tracking-tight text-balance md:text-6xl">
          Tricky ideas, explained until they click.
        </h1>
        <p className="mt-4 max-w-prose text-lg leading-8 text-pretty text-muted-foreground">
          Free tutorials, short videos and hands-on pages by Hannah, for
          engineers and for anyone who is just curious.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Button asChild size="lg">
            <Link href="/browse/">
              Browse everything
              <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/about/">About the site</Link>
          </Button>
        </div>
        {popular.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Popular</span>
            <ul aria-label="Popular tags" className="flex flex-wrap gap-2">
              {popular.map(({ tag }) => (
                <li key={tag.slug}>
                  <FilterChip
                    href={browseHref({}, "tag", tag.slug)}
                    label={tag.label}
                    pill
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <HeroDemo />
    </Page>
  );
}

function HeroDemo() {
  return (
    <section aria-labelledby="hero-demo-heading" className="lg:col-span-5">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="hero-demo-heading"
          className="font-display text-lg font-semibold tracking-tight"
        >
          How does an array grow?
        </h2>
        <Button asChild variant="link" size="sm">
          <Link href={ARRAY_LESSON_HREF}>
            Full lesson
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
      <Widget widgetKey="dsa:array" />
    </section>
  );
}
