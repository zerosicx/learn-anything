import GithubSlugger from "github-slugger";

export interface Heading {
  id: string;
  text: string;
}

const FENCE = /^\s*(```|~~~)/;
const H2 = /^##\s+(.+?)\s*#*\s*$/;

/**
 * Section headings (h2) for the "On this page" list. Ids come from the same
 * slugger rehype-slug uses, so each link matches the rendered heading's id.
 */
export function extractHeadings(source: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let inFence = false;
  for (const line of source.split("\n")) {
    if (FENCE.test(line)) inFence = !inFence;
    const match = inFence ? null : H2.exec(line);
    if (match?.[1] === undefined) continue;
    headings.push({ id: slugger.slug(match[1]), text: match[1] });
  }
  return headings;
}
