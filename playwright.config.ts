import { defineConfig, devices } from "@playwright/test";

/*
  The web server builds the static export and serves `out/` the way GitHub
  Pages will (`scripts/serve-static.mjs`). With `DEPLOY_TARGET=github-pages`
  the export and the server both use the `/learn-anything` base path, so the
  same suite proves the deployed URLs work. Specs navigate with relative paths
  (`browse/`, not `/browse/`) so they resolve under either base.

  `PW_CHANNEL=chrome` runs against a system Chrome (used where the bundled
  browser cannot be downloaded); unset, Playwright uses its own Chromium.
*/
const PORT = 3000;
const basePath =
  process.env.DEPLOY_TARGET === "github-pages" ? "/learn-anything" : "";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: "html",
  use: {
    baseURL: `http://127.0.0.1:${String(PORT)}${basePath}/`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        channel: process.env.PW_CHANNEL ?? undefined,
      },
    },
  ],
  webServer: {
    command: `pnpm build && node scripts/serve-static.mjs out ${String(PORT)} ${basePath}`,
    url: `http://127.0.0.1:${String(PORT)}${basePath}/`,
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
  },
});
