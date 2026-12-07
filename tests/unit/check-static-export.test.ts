import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const script = path.join(repoRoot, "scripts/check-static-export.mjs");
const tmpRoots: string[] = [];

const GOOD_CONFIG = `const nextConfig = {\n  output: "export",\n  images: { unoptimized: true },\n  trailingSlash: true,\n};\nexport default nextConfig;\n`;

function mkTree(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "static-export-"));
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

afterAll(() => {
  for (const root of tmpRoots) {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

describe("check-static-export", () => {
  it("passes a clean static-export tree", () => {
    const { status, output } = run({
      "next.config.ts": GOOD_CONFIG,
      "app/page.tsx": "export default function Page() {\n  return null;\n}\n",
      "app/[slug]/page.tsx":
        "export function generateStaticParams() {\n  return [];\n}\nexport default function Page() {\n  return null;\n}\n",
    });
    expect(status).toBe(0);
    expect(output).toContain("passed");
  });

  it("fails on a route handler", () => {
    expectViolation(
      {
        "next.config.ts": GOOD_CONFIG,
        "app/api/route.ts": "export function GET() {}\n",
      },
      "Route handler",
    );
  });

  it("fails on a server action", () => {
    expectViolation(
      {
        "next.config.ts": GOOD_CONFIG,
        "app/actions.ts": '"use server";\nexport function act() {}\n',
      },
      "use server",
    );
  });

  it("fails on middleware", () => {
    expectViolation(
      {
        "next.config.ts": GOOD_CONFIG,
        "middleware.ts": "export function middleware() {}\n",
      },
      "middleware",
    );
  });

  it("fails on a server-only segment config export", () => {
    expectViolation(
      {
        "next.config.ts": GOOD_CONFIG,
        "app/page.tsx":
          'export const dynamic = "force-dynamic";\nexport default function Page() {\n  return null;\n}\n',
      },
      "dynamic",
    );
  });

  it("fails on next/headers usage", () => {
    expectViolation(
      {
        "next.config.ts": GOOD_CONFIG,
        "app/page.tsx":
          'import { headers } from "next/headers";\nexport default function Page() {\n  headers();\n  return null;\n}\n',
      },
      "next/headers",
    );
  });

  it("fails on a dynamic route missing generateStaticParams", () => {
    expectViolation(
      {
        "next.config.ts": GOOD_CONFIG,
        "app/[slug]/page.tsx":
          "export default function Page() {\n  return null;\n}\n",
      },
      "generateStaticParams",
    );
  });

  it("fails on next/image that is not unoptimized", () => {
    expectViolation(
      {
        "next.config.ts": 'export default { output: "export" };\n',
        "app/page.tsx": "export default function Page() {\n  return null;\n}\n",
      },
      "unoptimized",
    );
  });
});
