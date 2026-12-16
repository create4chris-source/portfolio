import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const output = (page: Page) => page.getByLabel("Generated portfolio.config.ts");
const open = (page: Page, title: string) => page.locator("summary", { hasText: new RegExp(`^${title}$`) }).click();

async function expectNoHorizontalOverflow(page: Page) {
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect(scroll, "page is wider than the screen").toBeLessThanOrEqual(width);
}

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("builder/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Config builder" })).toBeVisible();
});

test("starts from the preset and shows a complete config", async ({ page }) => {
  await expect(output(page)).toHaveValue(/export default definePortfolio\(\{/);
  await expect(output(page)).toHaveValue(/name: "Alex Example"/);
  await page.getByLabel("Preset").selectOption("designer");
  await expect(output(page)).toHaveValue(/preset: "designer"/);
  await expect(output(page)).toHaveValue(/name: "Sam Sample"/);
});

test("typing updates the file, with quotes escaped", async ({ page }) => {
  await open(page, "Profile");
  await page.getByLabel("Full name").fill(`Jordan "JJ" O'Sample`);
  await page.getByLabel("Job title").fill("Sample Engineer");
  await expect(output(page)).toHaveValue(/name: "Jordan \\"JJ\\" O'Sample",/);
  await expect(output(page)).toHaveValue(/role: "Sample Engineer",/);

  await open(page, "Look and site settings");
  await page.getByLabel("Color theme").selectOption("forest");
  await expect(output(page)).toHaveValue(/theme: "forest"/);

  await open(page, "Sections on or off");
  await page.getByLabel("Testimonials").uncheck();
  await expect(output(page)).toHaveValue(/testimonials: false,/);
});

test("adds and removes entries", async ({ page }) => {
  await open(page, "Education");
  const schools = page.locator('fieldset[data-entry="school"]');
  await expect(schools).toHaveCount(1);
  await page.getByRole("button", { name: "Add school" }).click();
  await expect(schools).toHaveCount(2);
  await schools.nth(1).getByLabel("School", { exact: true }).fill("Sample Night School");
  await schools.nth(1).getByLabel("Degree or course").fill("Certificate in Testing");
  await expect(output(page)).toHaveValue(/school: "Sample Night School"/);
  await expect(output(page)).toHaveValue(/degree: "Certificate in Testing"/);

  await page.getByRole("button", { name: "Remove school 1" }).click();
  await expect(schools).toHaveCount(1);
  await expect(output(page)).not.toHaveValue(/Example State University/);
  await expectNoHorizontalOverflow(page);
});

test("Copy puts the file on the clipboard", async ({ page }) => {
  await open(page, "Profile");
  await page.getByLabel("Full name").fill("Copy Test Person");
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(page.getByText(/^Copied/)).toBeVisible();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toBe(await output(page).inputValue());
  expect(clip).toContain('name: "Copy Test Person"');
});

test("Download file saves portfolio.config.ts", async ({ page }) => {
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download file" }).click()]);
  expect(download.suggestedFilename()).toBe("portfolio.config.ts");
  const text = readFileSync((await download.path())!, "utf8");
  expect(text).toBe(await output(page).inputValue());
});

test("progress is saved in the browser", async ({ page }) => {
  await open(page, "Profile");
  await page.getByLabel("Full name").fill("Saved Sample");
  await page.waitForTimeout(600);
  await page.reload();
  await expect(output(page)).toHaveValue(/name: "Saved Sample"/);
});

test("imports an existing config and reports bad text", async ({ page }) => {
  await page.getByText("Already have a config? Import it").click();
  const box = page.getByLabel("Config file text");
  await box.fill(`import { definePortfolio } from "@/lib/config/define";
export default definePortfolio({
  preset: "videoCreator", // comment
  site: { url: "", language: "en", theme: "sunset", colorMode: "dark", showModeToggle: true, showThemePicker: false, showPresetSwitcher: false, blog: false },
  sections: { hero: true, about: true, services: false, experience: true, education: true, skills: true, projects: true, certifications: true, testimonials: true, contact: true },
  profile: { name: 'Imported Sample', role: "Editor" },
});`);
  await page.getByRole("button", { name: "Import pasted text" }).click();
  await expect(output(page)).toHaveValue(/name: "Imported Sample"/);
  await expect(output(page)).toHaveValue(/theme: "sunset"/);
  await expect(output(page)).toHaveValue(/services: false/);

  await box.fill("definePortfolio({ profile: { name: process.env.NAME } })");
  await page.getByRole("button", { name: "Import pasted text" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Line 1" })).toContainText("isn't plain data");
});

test("no horizontal overflow and every field has a label", async ({ page }) => {
  // Open every section, including nested ones.
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
  await expectNoHorizontalOverflow(page);
  const unlabeled = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")]
      .filter((el) => !(el.labels && el.labels.length) && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby"))
      .map((el) => el.outerHTML.slice(0, 120)),
  );
  expect(unlabeled).toEqual([]);
  const unnamedButtons = await page.evaluate(() =>
    [...document.querySelectorAll("button")].filter((b) => !b.textContent?.trim() && !b.getAttribute("aria-label")).length,
  );
  expect(unnamedButtons).toBe(0);
});
