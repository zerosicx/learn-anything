import type { Metadata } from "next";
import { Suspense } from "react";

import { BrowseView } from "@/components/browse/BrowseView";
import { Page } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/Headings";
import { listPublished } from "@/lib/published-content";

export const metadata: Metadata = { title: "Browse" };

export default async function BrowsePage() {
  const items = await listPublished();
  return (
    <Page>
      <PageHeader title="Browse">
        <p>
          Tutorials, videos, resources and interactive pages, filtered by topic,
          format or tag.
        </p>
      </PageHeader>
      <div className="mt-8">
        {/* useSearchParams needs a Suspense boundary under static export. */}
        <Suspense>
          <BrowseView items={items} />
        </Suspense>
      </div>
    </Page>
  );
}
