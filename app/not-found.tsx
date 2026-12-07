import Link from "next/link";

import { Page } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/Headings";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Page>
      <PageHeader title="This page wandered off">
        <p className="max-w-prose text-pretty">
          We couldn&apos;t find what you were looking for. It may have moved, or
          it hasn&apos;t been written yet.
        </p>
      </PageHeader>
      <Button asChild size="lg" className="mt-8">
        <Link href="/">Back to home</Link>
      </Button>
    </Page>
  );
}
