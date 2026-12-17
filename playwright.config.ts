import { defineConfig } from "@playwright/test";

/**
 * Browser tests. Three ways to run them:
 *   pnpm build && pnpm test:e2e                       -> against `next start`
 *   pnpm build:static && E2E_STATIC=1 pnpm test:e2e   -> against the static export in /out
 *       (set NEXT_PUBLIC_BASE_PATH=/portfolio for both commands to mimic GitHub Pages)
 *   E2E_BASE_URL=https://example.com/ pnpm test:e2e   -> against a deployed copy
 */
const external = process.env.E2E_BASE_URL;
const staticExport = process.env.E2E_STATIC === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const port = staticExport ? 3200 : 3100;
const baseURL = external ? external.replace(/\/?$/, "/") : `http://localhost:${port}${staticExport ? basePath : ""}/`;

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL, trace: "off" },
  projects: [
    { name: "phone-360", use: { browserName: "chromium", viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1280, height: 800 } } },
  ],
  webServer: external
    ? undefined
    : {
        command: staticExport ? `node scripts/serve-static.mjs ${port} ${basePath}` : `pnpm start --port ${port}`,
        url: `${baseURL}builder/`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
