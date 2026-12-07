import type { ComponentProps } from "react";

type RawHtmlProps = Omit<ComponentProps<"div">, "dangerouslySetInnerHTML"> & {
  html: string;
};

/*
  The ONLY sanctioned use of `dangerouslySetInnerHTML`.

  `dangerouslySetInnerHTML` is banned everywhere else (ESLint
  `no-restricted-syntax`); the ban is lifted only for this file via a `files:`
  override in eslint.config.mjs. Callers are responsible for passing trusted,
  sanitised HTML only (e.g. build-time MDX/markdown output), never user input.
*/
export function RawHtml({ html, ...props }: RawHtmlProps) {
  return <div {...props} dangerouslySetInnerHTML={{ __html: html }} />;
}
