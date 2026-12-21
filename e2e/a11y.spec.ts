import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Automated accessibility scan (axe-core, WCAG 2.2 A/AA) of every page type,
 * in light and dark mode. Preset pages only exist in demo mode, so they are
 * skipped when they return 404.
 */
const PAGES = ["", "blog/", "blog/page/2/", "blog/write-a-post/", "blog/show-code/", "blog/make-this-site-yours/", "blog/add-photos-and-video/", "builder/", "presets/designer/", "presets/video-creator/", "presets/studio/", "presets/kinetic/", "this-page-does-not-exist/"];

for (const scheme of ["light", "dark"] as const) {
  for (const path of PAGES) {
    test(`${scheme}: /${path} has no accessibility violations`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      const res = await page.goto(path);
      if (path.startsWith("presets/") && res?.status() === 404) test.skip(true, "preset pages need demo mode");
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const summary = results.violations.map((v) => ({
        rule: v.id,
        impact: v.impact,
        nodes: v.nodes.slice(0, 3).map((n) => `${n.target.join(" ")} :: ${n.failureSummary?.split("\n")[1]?.trim() ?? ""}`),
      }));
      expect(summary).toEqual([]);
    });
  }
}

// Every color theme, light and dark, on the page that uses the most colors.
for (const theme of ["mono", "ocean", "forest", "sunset", "orchid"]) {
  for (const scheme of ["light", "dark"] as const) {
    test(`theme ${theme} (${scheme}) has enough color contrast`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto("");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await page.locator("#contact").scrollIntoViewIfNeeded();
      const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
      const nodes = results.violations.flatMap((v) => v.nodes.map((n) => `${n.target.join(" ")} :: ${n.failureSummary?.split("\n")[1]?.trim() ?? ""}`));
      expect(nodes).toEqual([]);
    });
  }
}

for (const scheme of ["light", "dark"] as const) {
  test(`${scheme}: every step of the form is accessible`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.goto("builder/");
    for (const name of ["Template", "You", "Work", "More", "Publish"]) {
      await page.getByRole("navigation", { name: "Steps" }).getByRole("button", { name }).click();
      const results = await new AxeBuilder({ page }).exclude("iframe").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(results.violations.map((v) => `${name}: ${v.id} ${v.nodes[0]!.target.join(" ")} ${v.nodes[0]!.failureSummary}`)).toEqual([]);
    }
  });
}
