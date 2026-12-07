import {
  getContentRepository,
  type ContentRepository,
  type ContentSummary,
} from "@/content";

function lastChanged(item: ContentSummary): string {
  return item.updatedAt ?? item.publishedAt;
}

/** Every non-draft item, most recently published or updated first. */
export async function listPublished(
  repository: ContentRepository = getContentRepository(),
): Promise<ContentSummary[]> {
  const items = await repository.list();
  return items
    .filter((item) => !item.draft)
    .sort((a, b) => lastChanged(b).localeCompare(lastChanged(a)));
}
