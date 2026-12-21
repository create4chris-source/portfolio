// Turns samples.html into the .webp pictures in public/samples, and draws the
// sample video clip (needs ffmpeg).
// Only needed when you change samples.html: node scripts/samples/render.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createRequire } from "node:module";

// sharp is installed as part of Next.js.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next"))("sharp");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
await page.goto(new URL("samples.html", import.meta.url).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
console.log("font loaded:", await page.evaluate(() => document.fonts.check('16px "Mona Sans"')));
for (const frame of await page.locator(".f").all()) {
  const out = fileURLToPath(new URL(`../../public/samples/${await frame.getAttribute("id")}.webp`, import.meta.url));
  await sharp(await frame.screenshot()).webp({ quality: 82 }).toFile(out);
}

// A three-second loop for the sample video: a lamp swinging over a table.
const FRAMES = 72;
const lamp = (i) => {
  const t = (i / FRAMES) * 2 * Math.PI;
  const angle = 17 * Math.sin(t);
  const x = 640 - 420 * Math.tan((angle * Math.PI) / 180);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="1280" height="720" fill="#1f3a5f"/><rect y="590" width="1280" height="130" fill="#14273f"/><ellipse cx="${x}" cy="612" rx="${270 + 26 * Math.abs(Math.sin(t))}" ry="34" fill="#ffd873"/><g transform="rotate(${angle} 640 -120)"><path d="M530 330L395 640H885L750 330Z" fill="#ffd873" opacity=".22"/><path d="M640 -120V210" stroke="#f4efe6" stroke-width="6"/><circle cx="640" cy="334" r="34" fill="#fff3cf"/><path d="M612 206H668L760 336H520Z" fill="#e4572e"/></g><g fill="#f4efe6"><path d="M596 612V548H672V612C672 632 596 632 596 612Z"/><path d="M672 560H690C706 560 706 596 690 596H672" fill="none" stroke="#f4efe6" stroke-width="9"/></g></svg>`;
};
const frames = mkdtempSync(join(tmpdir(), "lamp-"));
await Promise.all(Array.from({ length: FRAMES }, (_, i) => sharp(Buffer.from(lamp(i))).png().toFile(join(frames, `${String(i).padStart(3, "0")}.png`))));
const clip = fileURLToPath(new URL("../../public/videos/sample-clip.mp4", import.meta.url));
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "24", "-i", join(frames, "%03d.png"), "-c:v", "libx264", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart", clip]);
await browser.close();
