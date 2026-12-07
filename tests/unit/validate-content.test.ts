import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const script = path.join(repoRoot, "scripts/validate-content.mjs");
const tmpRoots: string[] = [];

function mkTree(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "validate-content-"));
  tmpRoots.push(root);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }
  return root;
}

function isExecError(
  error: unknown,
): error is { status?: number; stdout?: string; stderr?: string } {
  return typeof error === "object" && error !== null;
}

function run(files: Record<string, string>): {
  status: number;
  output: string;
} {
  const root = mkTree(files);
  try {
    const stdout = execFileSync("node", [script, root], {
      encoding: "utf8",
      // Capture the child's stderr instead of letting execFileSync echo it to
      // our stderr, so `pnpm test` output stays pristine. The failing-case
      // assertions read it back from error.stderr below.
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { status: 0, output: stdout };
  } catch (error) {
    if (!isExecError(error)) throw error;
    return {
      status: error.status ?? 1,
      output: `${error.stdout ?? ""}${error.stderr ?? ""}`,
    };
  }
}

function expectViolation(files: Record<string, string>, needle: string): void {
  const { status, output } = run(files);
  expect(status).not.toBe(0);
  expect(output).toContain(needle);
}

// Built at runtime so this spec does not itself contain the banned literals
// (tests/unit is linted by local/no-em-dash).
const EM_DASH = String.fromCharCode(0x2014);
const MDASH_ENTITY = ["&", "mdash", ";"].join("");

afterAll(() => {
  for (const root of tmpRoots) {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

describe("validate-content", () => {
  it("skips when there is no content tree", () => {
    const { status, output } = run({ "README.md": "hi\n" });
    expect(status).toBe(0);
    expect(output).toContain("skipped");
  });

  it("passes a clean content tree", () => {
    const { status, output } = run({
      "content/a.mdx": "---\nkind: article\n---\n\nClean prose, no tells.\n",
      "content/_meta/taxonomy.json": '{ "categories": [] }\n',
    });
    expect(status).toBe(0);
    expect(output).toContain("passed");
  });

  it("fails on an em dash in MDX prose", () => {
    expectViolation(
      { "content/a.mdx": `First principles ${EM_DASH} explained.\n` },
      "em dash",
    );
  });

  it("fails on an em dash in JSON content", () => {
    expectViolation(
      { "content/quiz.json": `{ "title": "Work ${EM_DASH} style" }\n` },
      "em dash",
    );
  });

  it("fails on a mdash HTML entity", () => {
    expectViolation(
      { "content/a.mdx": `First principles ${MDASH_ENTITY} explained.\n` },
      MDASH_ENTITY,
    );
  });

  it("fails on malformed JSON", () => {
    expectViolation({ "content/broken.json": "{ not valid\n" }, "JSON");
  });
});
