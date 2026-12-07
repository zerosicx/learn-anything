#!/usr/bin/env node
/*
  Deterministic static-export safety check (plan §10.2).

  Fails when the codebase uses any Next.js feature that is incompatible with
  `output: 'export'` (a pure static site served by GitHub Pages):

    - route handlers (a route file in any app segment)
    - middleware / proxy
    - server actions ("use server")
    - server-only segment config exports (dynamic / revalidate / fetchCache / runtime)
    - server-only request APIs (next/headers, cookies(), draftMode())
    - a dynamic route segment ([param]) with a page that omits generateStaticParams
    - next/image that is not `unoptimized`

  Usage:
    node scripts/check-static-export.mjs [rootDir] [--with-build]

  `rootDir` defaults to the current working directory (used by tests to point the
  scan at a fixture tree). `--with-build` additionally runs `next build` and
  asserts that `out/` is produced.
*/
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const withBuild = args.includes("--with-build");
const positional = args.find((a) => !a.startsWith("--"));
const root = positional ? path.resolve(positional) : process.cwd();

const SOURCE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);

/** Recursively collect files under `dir` (returns absolute paths). */
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function rel(file) {
  return path.relative(root, file) || path.basename(file);
}

const appDir = path.join(root, "app");
const srcDir = path.join(root, "src");
const violations = [];

const appFiles = walk(appDir);
const sourceFiles = [...appFiles, ...walk(srcDir)].filter((f) =>
  SOURCE_EXT.has(path.extname(f)),
);

// 1. Route handlers.
for (const file of appFiles) {
  if (/(^|\/)route\.(t|j)sx?$/.test(file)) {
    violations.push(
      `Route handler is not allowed under static export: ${rel(file)}`,
    );
  }
}

// 2. Middleware / proxy.
for (const base of ["middleware", "proxy"]) {
  for (const dir of [root, srcDir]) {
    for (const ext of [".ts", ".js"]) {
      const candidate = path.join(dir, `${base}${ext}`);
      if (fs.existsSync(candidate)) {
        violations.push(
          `${base} is not allowed under static export: ${rel(candidate)}`,
        );
      }
    }
  }
}

const SERVER_DIRECTIVE = /^\s*["']use server["']\s*;?\s*$/m;
const SEGMENT_EXPORT =
  /export\s+(?:const|let|var)\s+(dynamic|revalidate|fetchCache|runtime)\b/;
const HEADERS_IMPORT = /from\s+["']next\/headers["']/;
const REQUEST_API = /\b(cookies|draftMode|headers)\s*\(/;

for (const file of sourceFiles) {
  const code = read(file);

  if (SERVER_DIRECTIVE.test(code)) {
    violations.push(
      `Server action ("use server") is not allowed under static export: ${rel(file)}`,
    );
  }
  const segment = SEGMENT_EXPORT.exec(code);
  if (segment) {
    violations.push(
      `Server-only route config \`export const ${segment[1]}\` is not allowed under static export: ${rel(file)}`,
    );
  }
  if (HEADERS_IMPORT.test(code)) {
    violations.push(
      `Import of next/headers is not allowed under static export: ${rel(file)}`,
    );
    // The request-API check below would double-report headers(); skip it there.
  } else if (
    REQUEST_API.test(code) &&
    /\b(cookies|draftMode)\s*\(/.test(code)
  ) {
    violations.push(
      `Server-only request API (cookies()/draftMode()) is not allowed under static export: ${rel(file)}`,
    );
  }
}

// 5. Dynamic segments must enumerate params with generateStaticParams.
function routeHasStaticParams(pageFile) {
  // Look at the page file and every ancestor layout up to the app root.
  let dir = path.dirname(pageFile);
  const files = [pageFile];
  while (dir.startsWith(appDir) && dir.length >= appDir.length) {
    for (const ext of [".tsx", ".ts", ".jsx", ".js"]) {
      const layout = path.join(dir, `layout${ext}`);
      if (fs.existsSync(layout)) files.push(layout);
    }
    if (dir === appDir) break;
    dir = path.dirname(dir);
  }
  return files.some((f) => /generateStaticParams/.test(read(f)));
}

for (const file of appFiles) {
  if (!/(^|\/)page\.(t|j)sx?$/.test(file)) continue;
  const routePath = path.relative(appDir, file);
  const isDynamic = routePath
    .split(path.sep)
    .some((seg) => /^\[.+\]$/.test(seg));
  if (isDynamic && !routeHasStaticParams(file)) {
    violations.push(
      `Dynamic route is missing generateStaticParams: ${rel(file)}`,
    );
  }
}

// 7. next/image must be unoptimized when exporting.
const nextConfig = [".ts", ".js", ".mjs"]
  .map((ext) => path.join(root, `next.config${ext}`))
  .find((p) => fs.existsSync(p));
if (nextConfig) {
  const code = read(nextConfig);
  const isExport = /output\s*:\s*["']export["']/.test(code);
  const isUnoptimized = /images\s*:\s*{[^}]*unoptimized\s*:\s*true/.test(code);
  if (isExport && !isUnoptimized) {
    violations.push(
      `next.config must set images.unoptimized: true under static export: ${rel(nextConfig)}`,
    );
  }
}

if (violations.length > 0) {
  console.error(
    `✗ Static-export safety check failed (${violations.length} issue(s)):`,
  );
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}

console.log(
  "✓ Static-export safety check passed: no server-only features found.",
);

if (withBuild) {
  console.log("Running `next build` and asserting out/ is produced…");
  execFileSync("pnpm", ["build"], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, DEPLOY_TARGET: "github-pages" },
  });
  const outDir = path.join(root, "out");
  if (!fs.existsSync(path.join(outDir, "index.html"))) {
    console.error("✗ Build did not produce out/index.html");
    process.exit(1);
  }
  console.log("✓ Build produced out/index.html");
}
