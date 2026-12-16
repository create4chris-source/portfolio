import { defineConfig } from "@playwright/test";

/**
 * Browser tests for /builder. Run `pnpm build` first, then `pnpm test:e2e`.
 * To test a deployed copy instead: E2E_BASE_URL=https://example.com/ pnpm test:e2e
 */
const external = process.env.E2E_BASE_URL;
const baseURL = external ? external.replace(/\/?$/, "/") : "http://localhost:3100/";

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
    : { command: "pnpm start --port 3100", url: "http://localhost:3100/builder", reuseExistingServer: !process.env.CI, timeout: 60_000 },
});
