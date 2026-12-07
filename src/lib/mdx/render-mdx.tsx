import { evaluate } from "@mdx-js/mdx";
import type { ReactElement } from "react";
import * as runtime from "react/jsx-runtime";
import rehypePrettyCode, { type Options } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { createHighlighter } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

import { mdxComponents } from "@/components/mdx/mdx-components";

/*
  Shiki's JavaScript regex engine instead of the default Oniguruma WebAssembly
  build: it needs no wasm loader, so the same pipeline runs in `next build` and
  under jsdom in Vitest.
*/
const codeOptions: Options = {
  theme: "github-dark-default",
  keepBackground: true,
  getHighlighter: (options) =>
    createHighlighter({ ...options, engine: createJavaScriptRegexEngine() }),
};

/**
 * Compiles a repository MDX body into React. Detail pages are server
 * components, so under static export this runs once at build time and no MDX
 * compiler ships to the browser.
 */
export async function renderMdx(source: string): Promise<ReactElement> {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, [rehypePrettyCode, codeOptions]],
  });
  return <Content components={mdxComponents} />;
}
