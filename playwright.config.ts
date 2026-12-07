import { defineConfig, devices } from "@playwright/test";

/*
  Playwright is configured here in wp1; the full end-to-end suite is authored in
  wp12. The scaffold ships one smoke spec so the config and test directory are
  real, linted, and runnable.

  The web server builds the static export and serves `out/` the same way GitHub
  Pages will. `PW_CHANNEL=chrome` runs against a system Chrome (used where the
  bundled browser cannot be downloaded); unset, Playwright uses its own Chromium.
*/
const PORT = 3000;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: "html",
  use: {
    baseURL: `http://127.0.0.1:${String(PORT)}`,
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
    command: `pnpm build && python3 -m http.server ${String(PORT)} --directory out --bind 127.0.0.1`,
    url: `http://127.0.0.1:${String(PORT)}/`,
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
  },
});
