import { expect, test } from "@playwright/test";

/**
 * Every page: no console errors, nothing wider than the screen, and every
 * local link, image and video actually exists (catches base-path mistakes
 * on GitHub Pages).
 */
const PAGES = ["", "blog/", "blog/page/2/", "blog/write-a-post/", "blog/show-code/", "blog/make-this-site-yours/", "blog/add-photos-and-video/", "builder/", "presets/designer/", "presets/video-creator/", "presets/studio/", "presets/kinetic/"];

for (const path of PAGES) {
  test(`/${path} loads cleanly`, async ({ page, request, baseURL }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto(path);
    if (path.startsWith("presets/") && res?.status() === 404) test.skip(true, "preset pages need demo mode");
    expect(res?.status()).toBe(200);
    await page.waitForLoadState("networkidle");

    const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
    expect(scroll, "page is wider than the screen").toBeLessThanOrEqual(width);

    const origin = new URL(baseURL!).origin;
    const urls = await page.evaluate(() =>
      [
        ...[...document.querySelectorAll<HTMLAnchorElement>("a[href]")].map((a) => a.href),
        ...[...document.querySelectorAll<HTMLImageElement>("img[src]")].map((i) => i.src),
        ...[...document.querySelectorAll<HTMLVideoElement>("video[src]")].map((v) => v.src),
        ...[...document.querySelectorAll<HTMLVideoElement>("video[poster]")].map((v) => v.poster),
      ].map((u) => u.split("#")[0]!),
    );
    const local = [...new Set(urls.filter((u) => u.startsWith(origin)))];
    const broken: string[] = [];
    for (const u of local) {
      const r = await request.get(u, { maxRedirects: 5 });
      if (r.status() >= 400) broken.push(`${r.status()} ${u}`);
    }
    expect(broken).toEqual([]);
    expect(errors).toEqual([]);
  });
}
