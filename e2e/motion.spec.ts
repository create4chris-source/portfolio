import { expect, test, type Page } from "@playwright/test";

/** The two animated templates. They only exist on the demo build. */
async function open(page: Page, slug: string) {
  const res = await page.goto(`presets/${slug}/`);
  test.skip(res?.status() === 404, "preset pages need demo mode");
  await page.evaluate(() => document.fonts.ready);
}
const scrollTo = async (page: Page, y: number) => {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await page.waitForTimeout(150);
};
const place = (page: Page, selector: string) => page.locator(selector).evaluate((el) => ({ top: el.getBoundingClientRect().top + scrollY, height: (el as HTMLElement).offsetHeight }));

test.describe("Studio", () => {
  test("pictures change by themselves, and can be paused", async ({ page }) => {
    await open(page, "studio");
    const now = page.locator('#hero img[alt^="Preview of"]');
    await expect(now).toHaveAttribute("alt", "Preview of Five Stones");
    await expect(now).toHaveAttribute("alt", "Preview of Soft Rings", { timeout: 9000 });
    await page.getByRole("button", { name: "Pause the pictures" }).click();
    await page.getByRole("button", { name: "Next picture" }).click();
    await expect(now).toHaveAttribute("alt", "Preview of Blue Rooms");
    await page.waitForTimeout(6000);
    await expect(now).toHaveAttribute("alt", "Preview of Blue Rooms");
  });

  test("project pictures zoom out as they arrive", async ({ page }) => {
    await open(page, "studio");
    const picture = page.locator(".stack-picture > img").first();
    const { top } = await place(page, ".stack-picture >> nth=0");
    const scale = () => picture.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    await scrollTo(page, top - page.viewportSize()!.height + 20);
    const early = await scale();
    await scrollTo(page, top - 100);
    expect(early).toBeGreaterThan(1.2);
    expect(await scale()).toBeCloseTo(1, 1);
  });

  test("the headline is on the first screen", async ({ page }) => {
    await open(page, "studio");
    const { top, height } = await place(page, "#hero-heading");
    expect(top + height).toBeLessThanOrEqual(page.viewportSize()!.height);
  });

  test("the last line of a very long project can still be read", async ({ page }) => {
    await open(page, "studio");
    const text = page.locator(".stack-item").nth(1).locator(".prose p");
    await text.evaluate((el) => (el.innerHTML = `${"A long description that goes on. ".repeat(60)}<b id="end">The end.</b>`));
    await page.waitForTimeout(200);
    const { top, height } = await place(page, ".stack");
    let seen = false;
    for (let y = top; y < top + height && !seen; y += 120) {
      await page.evaluate((t) => window.scrollTo({ top: t, behavior: "instant" }), y);
      seen = await page.evaluate(() => {
        const end = document.getElementById("end")!;
        const b = end.getBoundingClientRect();
        return b.top > 64 && b.bottom < innerHeight && end.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
      });
    }
    expect(seen).toBe(true);
  });

  test("pictures another website won't share still show", async ({ page }) => {
    await page.route(/\/samples\/.*\.webp/, async (route) => {
      // Fail only the copies WebGL asks for.
      if (route.request().headers()["origin"] || route.request().headers()["sec-fetch-mode"] === "cors") await route.abort();
      else await route.continue();
    });
    await open(page, "studio");
    await expect(page.locator("#hero canvas")).toHaveCSS("opacity", "0");
    await expect(page.locator('#hero img[alt="Preview of Five Stones"]')).toHaveCSS("opacity", "1");
  });
});

test.describe("Kinetic", () => {
  test("projects travel sideways, and the last one arrives in full", async ({ page }) => {
    await open(page, "kinetic");
    const { top, height } = await place(page, ".rail");
    const view = page.viewportSize()!;
    await scrollTo(page, top - 64);
    const first = page.locator(".rail-card").first();
    expect((await first.boundingBox())!.x).toBeGreaterThanOrEqual(0);
    await scrollTo(page, top + height - view.height);
    const last = (await page.locator(".rail-card").last().boundingBox())!;
    expect(last.x).toBeGreaterThanOrEqual(0);
    expect(last.x + last.width).toBeLessThanOrEqual(view.width + 1);
    expect(last.y + last.height).toBeLessThanOrEqual(view.height);
  });

  test("skills slide in, then rest where every word can be read", async ({ page }) => {
    await open(page, "kinetic");
    for (const row of await page.locator(".slide-row").all()) {
      const { top, height } = await row.evaluate((el) => ({ top: el.getBoundingClientRect().top + scrollY, height: (el as HTMLElement).offsetHeight }));
      const view = page.viewportSize()!;
      const shift = () => row.locator("li").first().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
      await scrollTo(page, top - view.height + 10);
      const before = await shift();
      await scrollTo(page, top - view.height * 0.35);
      expect(Math.abs(before), "moves at first").toBeGreaterThan(40);
      expect(await shift(), "then stands still").toBe(0);
      for (const li of await row.locator("li").all()) {
        const b = (await li.boundingBox())!;
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width).toBeLessThanOrEqual(view.width);
      }
      expect(height).toBeGreaterThan(0);
    }
  });

  test("tabbing to a project brings it into view", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard");
    await open(page, "kinetic");
    await page.getByRole("link", { name: "Slinky Radio" }).focus();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Go!" })).toBeFocused();
    await page.waitForTimeout(200);
    await expect(page.getByRole("link", { name: "Go!" })).toBeInViewport({ ratio: 1 });
  });

  test("long text turns the row into one you swipe", async ({ page }) => {
    await open(page, "kinetic");
    await page.locator(".rail-card .prose p").first().evaluate((el) => (el.textContent = "A long description that goes on. ".repeat(80)));
    await page.setViewportSize({ width: page.viewportSize()!.width - 1, height: page.viewportSize()!.height });
    await expect(page.locator(".rail")).toHaveAttribute("data-flat", "");
    const { top, height } = await place(page, ".rail-card >> nth=0");
    await scrollTo(page, top + height - page.viewportSize()!.height + 20);
    await expect(page.locator(".rail-card").first().getByRole("list", { name: "Tags" })).toBeInViewport();
  });

  test("the giant name fits, stretches, and is read out normally", async ({ page }) => {
    await open(page, "kinetic");
    await expect(page.getByRole("heading", { level: 1, name: "Kofi Sample", exact: true })).toBeVisible();
    const widths = () => page.locator("#hero-heading [aria-hidden] > span > span").evaluateAll((l) => l.map((x) => getComputedStyle(x).fontStretch));
    await page.waitForTimeout(4500); // the opening wave
    expect(new Set(await widths()).size, "at rest every letter is the same").toBeLessThan(4);
    const box = (await page.locator("#hero-heading").boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 40);
    await page.mouse.move(box.x + 30, box.y + 50);
    await expect.poll(async () => new Set(await widths()).size).toBeGreaterThan(4);
    const right = await page.locator("#hero-heading [aria-hidden] > span").evaluateAll((l) => Math.max(...l.map((x) => x.getBoundingClientRect().right)));
    expect(right).toBeLessThanOrEqual(page.viewportSize()!.width);
  });
});

for (const slug of ["studio", "kinetic"]) {
  test(`${slug}: stands still for people who ask for less motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, slug);
    await page.waitForTimeout(500);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
    expect(running).toBe(0);
    if (slug === "studio") {
      await expect(page.getByRole("button", { name: "Play the pictures" })).toBeVisible();
      const tops = await page.locator(".stack-item").evaluateAll((l) => l.map((x) => getComputedStyle(x).position));
      expect(new Set(tops)).toEqual(new Set(["static"]));
    } else {
      expect(await page.locator(".slide-row li").last().evaluate((el) => getComputedStyle(el).transform)).toBe("none");
      expect(await page.locator(".rail-view").evaluate((v) => getComputedStyle(v).overflowX)).toBe("auto");
    }
  });
}
