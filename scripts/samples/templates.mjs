// Takes the template pictures shown in step 1 of the form.
// Run it after changing the design: NEXT_PUBLIC_DEMO_MODE=true pnpm build && pnpm start --port 3100
// and in a second terminal: node scripts/samples/templates.mjs
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next"))("sharp");
const browser = await chromium.launch();
await Promise.all(
  ["developer", "designer", "video-creator", "studio", "kinetic"].map(async (slug) => {
    const page = await browser.newPage({ viewport: { width: 1120, height: 840 }, colorScheme: "light", reducedMotion: "reduce" });
    await page.goto(`http://localhost:3100/presets/${slug}`, { waitUntil: "networkidle" });
    await page.addStyleTag({ content: "nav[aria-label=Templates]{display:none} div:has(> .wrap > nav[aria-label=Templates]){display:none}" });
    const out = fileURLToPath(new URL(`../../public/templates/${slug}.webp`, import.meta.url));
    await sharp(await page.screenshot()).resize(960).webp({ quality: 80 }).toFile(out);
  }),
);
await browser.close();
