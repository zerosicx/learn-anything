import path from "node:path";

import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const fixtures = path.join(repoRoot, "tests/fixtures/guardrails");
const eslint = new ESLint({ cwd: repoRoot });

async function lint(absFile: string) {
  const results = await eslint.lintFiles([absFile]);
  return results.flatMap((result) => result.messages);
}

const lintFixture = (rel: string) => lint(path.join(fixtures, rel));

/** A bad snippet must trip exactly the rule it is designed to prove. */
const badCases: { file: string; rule: string }[] = [
  { file: "bad/effect.tsx", rule: "no-restricted-syntax" },
  { file: "bad/mobx.tsx", rule: "no-restricted-imports" },
  { file: "bad/console.ts", rule: "no-console" },
  { file: "bad/any.ts", rule: "@typescript-eslint/no-explicit-any" },
  { file: "bad/non-null.ts", rule: "@typescript-eslint/no-non-null-assertion" },
  {
    file: "bad/type-assertion.ts",
    rule: "@typescript-eslint/consistent-type-assertions",
  },
  {
    file: "bad/disable-no-reason.tsx",
    rule: "@eslint-community/eslint-comments/require-description",
  },
  {
    file: "bad/unlimited-disable.tsx",
    rule: "@eslint-community/eslint-comments/no-unlimited-disable",
  },
  { file: "bad/danger.tsx", rule: "no-restricted-syntax" },
  { file: "bad/inline-style.tsx", rule: "no-restricted-syntax" },
  { file: "bad/hex.ts", rule: "no-restricted-syntax" },
  {
    file: "bad/consistent-type-imports.ts",
    rule: "@typescript-eslint/consistent-type-imports",
  },
  { file: "bad/rules-of-hooks.tsx", rule: "react-hooks/rules-of-hooks" },
  { file: "bad/barrel.ts", rule: "no-restricted-imports" },
  { file: "bad/max-params.ts", rule: "max-params" },
  { file: "bad/max-depth.ts", rule: "max-depth" },
  { file: "bad/complexity.ts", rule: "complexity" },
  { file: "bad/em-dash.tsx", rule: "local/no-em-dash" },
  { file: "bad/mdash-entity.tsx", rule: "local/no-em-dash" },
  { file: "bad/spacing-arbitrary.tsx", rule: "local/spacing-scale" },
  { file: "bad/spacing-scale.tsx", rule: "local/spacing-scale" },
];

const goodFiles = [
  "good/effect.tsx",
  "good/console.ts",
  "good/any.ts",
  "good/non-null.ts",
  "good/type-assertion.ts",
  "good/danger.tsx",
  "good/inline-style.tsx",
  "good/hex.ts",
  "good/consistent-type-imports.ts",
  "good/rules-of-hooks.tsx",
  "good/barrel.ts",
  "good/size.ts",
  "good/em-dash.tsx",
  "good/spacing.tsx",
];

describe("guardrail ESLint rules", () => {
  it.each(badCases)("flags $rule in $file", async ({ file, rule }) => {
    const messages = await lintFixture(file);
    expect(messages.map((message) => message.ruleId)).toContain(rule);
  });

  it.each(goodFiles)("passes %s with no errors", async (file) => {
    const messages = await lintFixture(file);
    const errors = messages.filter((message) => message.severity === 2);
    expect(errors).toEqual([]);
  });

  it("allows console only in the sanctioned logger", async () => {
    const messages = await lint(path.join(repoRoot, "src/lib/logger.ts"));
    expect(messages.filter((message) => message.severity === 2)).toEqual([]);
  });

  it("allows dangerouslySetInnerHTML only in the sanctioned RawHtml", async () => {
    const messages = await lint(
      path.join(repoRoot, "src/components/content/RawHtml.tsx"),
    );
    expect(messages.filter((message) => message.severity === 2)).toEqual([]);
  });
});
