import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const output = (page: Page) => page.getByLabel("Generated portfolio.config.ts");
const step = (page: Page, name: string) => page.getByRole("navigation", { name: "Steps" }).getByRole("button", { name }).click();
const group = (page: Page, title: string) => page.locator("summary", { hasText: new RegExp(`^${title}`) }).first().click();
/** Tap a template or color the way a person does, on its card. */
async function choose(page: Page, name: string) {
  await page.locator("label", { hasText: new RegExp(`^${name}`) }).click();
  await expect(page.getByRole("radio", { name: new RegExp(`^${name}`) })).toBeChecked();
}
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

async function expectNoHorizontalOverflow(page: Page) {
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect(scroll, "page is wider than the screen").toBeLessThanOrEqual(width);
}

/** The file is on the last step, inside a closed box. */
async function openFile(page: Page) {
  await step(page, "Publish");
  await page.getByText("See or download the file").click();
}

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("builder/");
  await expect(page.getByRole("heading", { level: 2, name: "Pick a template" })).toBeVisible();
});

test("from nothing to a finished file", async ({ page }) => {
  await choose(page, "Designer");
  await choose(page, "Forest");
  await page.getByRole("button", { name: "Next" }).click();

  await page.getByLabel("Full name").fill(`Jordan "JJ" O'Sample`);
  await page.getByLabel("Job title").fill("Sample Engineer");
  await page.getByLabel("Email", { exact: true }).fill("jordan@sample.test");
  await page.getByRole("button", { name: "Next" }).click();

  await page.getByRole("button", { name: "Remove them" }).click();
  await page.getByRole("button", { name: "Add project" }).click();
  await page.getByLabel("Project name").fill("Paper planes");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();

  await expect(page.getByText("Some made-up content is left")).toBeVisible();
  await page.getByRole("button", { name: "Remove all sample content" }).click();
  await page.getByText("See or download the file").click();
  const file = output(page);
  await expect(file).toHaveValue(/preset: "designer"/);
  await expect(file).toHaveValue(/theme: "forest"/);
  await expect(file).toHaveValue(/name: "Jordan \\"JJ\\" O'Sample"/);
  await expect(file).toHaveValue(/title: "Paper planes"/);
  await expect(file).not.toHaveValue(/Sample quote|your-username|\/samples\//);
});

test("switching template keeps what you typed", async ({ page }) => {
  await step(page, "You");
  await page.getByLabel("Full name").fill("Kept Name");
  await step(page, "Template");
  await choose(page, "Video Creator");
  await openFile(page);
  await expect(output(page)).toHaveValue(/name: "Kept Name"/);
  await expect(output(page)).toHaveValue(/theme: "sunset"/);
});

test("a 'Use this template' link opens the form with that template", async ({ page }) => {
  await page.goto("builder/?template=designer");
  await expect(page.getByRole("radio", { name: /^Designer/ })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Orchid" })).toBeChecked();
});

test("a picked photo shows in the preview and can be saved for upload", async ({ page }) => {
  await step(page, "You");
  await page.getByLabel("Your photo", { exact: true }).setInputFiles({ name: "IMG_1234.PNG", mimeType: "image/png", buffer: PIXEL });
  await page.getByRole("button", { name: "Preview" }).click();
  const portrait = page.frameLocator('iframe[title="Full preview of your portfolio"]').getByRole("img", { name: /^Portrait of/ });
  await expect(portrait).toHaveAttribute("src", /^data:image\/jpeg/);
  await page.getByRole("button", { name: "Close" }).click();

  await step(page, "Publish");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Save photo.jpg" }).click()]);
  expect(download.suggestedFilename()).toBe("photo.jpg");
  await page.getByText("See or download the file").click();
  await expect(output(page)).toHaveValue(/avatar: "\/photo\.jpg"/);
});

test("a file that isn't a picture gives a clear message", async ({ page }) => {
  await step(page, "You");
  await page.getByLabel("Your photo", { exact: true }).setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("not a picture") });
  await expect(page.getByText("can't open that picture")).toBeVisible();
});

test("the preview follows what you type and the theme you pick", async ({ page }) => {
  await choose(page, "Forest");
  await step(page, "You");
  await page.getByLabel("Headline").fill("Hello from {firstName}");
  await page.getByLabel("Full name").fill("Robin Test");
  await page.getByRole("button", { name: "Preview" }).click();
  const frame = page.frameLocator('iframe[title="Full preview of your portfolio"]');
  await expect(frame.getByRole("heading", { level: 1 })).toHaveText("Hello from Robin");
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "forest");
});

test("GitHub links are built from the username", async ({ page }) => {
  await step(page, "Publish");
  await expect(page.getByText("Make my copy (type your username first)")).toBeVisible();
  await page.getByLabel("Your GitHub username").fill("https://github.com/Sample-User");
  const copy = page.getByRole("link", { name: "Make my copy" });
  await expect(copy).toHaveAttribute("href", /github\.com\/new\?template_owner=create4chris-source&template_name=portfolio&owner=Sample-User&name=sample-user\.github\.io&visibility=public/);
  await expect(page.getByRole("link", { name: "Open the website settings" })).toHaveAttribute("href", "https://github.com/Sample-User/sample-user.github.io/settings/pages");
  await expect(page.getByRole("link", { name: "Open my file" })).toHaveAttribute("href", "https://github.com/Sample-User/sample-user.github.io/edit/main/portfolio.config.ts");
  await expect(page.getByRole("link", { name: "sample-user.github.io", exact: true })).toHaveAttribute("href", "https://sample-user.github.io/");

  await page.getByText("want another name?").click();
  await page.getByLabel("Name of your copy").fill("my-site");
  await expect(page.getByRole("link", { name: "sample-user.github.io/my-site" })).toHaveAttribute("href", "https://sample-user.github.io/my-site/");

  await page.getByLabel("Your GitHub username").fill("not a name!");
  await expect(page.getByText("can't be a GitHub username")).toBeVisible();
});

test("adds, removes and hides entries", async ({ page }) => {
  await step(page, "More");
  await group(page, "Education");
  const schools = page.locator('fieldset[data-entry="school"]');
  await expect(schools).toHaveCount(1);
  await page.getByRole("button", { name: "Add school" }).click();
  await schools.nth(1).getByLabel("School", { exact: true }).fill("Sample Night School");
  await page.getByRole("button", { name: "Remove school 1" }).click();
  await expect(schools).toHaveCount(1);
  await group(page, "Testimonials");
  await page.locator("details[open]", { hasText: "Only use quotes" }).getByLabel("Show this section").uncheck();
  await openFile(page);
  await expect(output(page)).toHaveValue(/school: "Sample Night School"/);
  await expect(output(page)).not.toHaveValue(/Example State University/);
  await expect(output(page)).toHaveValue(/testimonials: false,/);
});

test("Copy and Download give the same finished file", async ({ page }) => {
  await openFile(page);
  await page.getByRole("button", { name: "Copy my details" }).click();
  await expect(page.getByText(/^Copied/)).toBeVisible();
  const text = await output(page).inputValue();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download file" }).click()]);
  expect(download.suggestedFilename()).toBe("portfolio.config.ts");
  expect(readFileSync((await download.path())!, "utf8")).toBe(text);
});

test("progress is saved, and old forms get the new sample name", async ({ page }) => {
  await step(page, "You");
  await page.getByLabel("Full name").fill("Saved Sample");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("portfolio-builder:v1"))).toContain("Saved Sample");
  await page.reload();
  await step(page, "You");
  await expect(page.getByLabel("Full name")).toHaveValue("Saved Sample");

  // Edit the saved form from another page; the open form would save over it.
  await page.goto("blog/");
  await page.evaluate(() => localStorage.setItem("portfolio-builder:v1", localStorage.getItem("portfolio-builder:v1")!.replace("Saved Sample", "Alex Example")));
  await page.goto("builder/");
  await step(page, "You");
  await expect(page.getByLabel("Full name")).toHaveValue("Christian Example");
});

test("something removed by accident can be brought back", async ({ page }) => {
  await step(page, "Work");
  await page.getByLabel("Project name").first().fill("Precious");
  await page.getByRole("button", { name: "Remove project 1" }).click();
  await expect(page.getByLabel("Project name").first()).not.toHaveValue("Precious");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByLabel("Project name").first()).toHaveValue("Precious");
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);

  // Undo must never throw away something typed after the removal.
  await page.getByRole("button", { name: "Remove project 2" }).click();
  await page.getByLabel("Project name").first().fill("Precious, renamed");
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
});

test("a color you picked survives switching template", async ({ page }) => {
  await choose(page, "Orchid");
  await choose(page, "Kinetic");
  await expect(page.getByRole("radio", { name: /^Orchid/ })).toBeChecked();
});

test("the last step says what is missing and takes you there", async ({ page }) => {
  await step(page, "Publish");
  await page.getByRole("button", { name: "Remove all sample content" }).click();
  await page.getByRole("button", { name: /^Fix: Add a project/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Show your work" })).toBeVisible();
});

test("choosing a CV fills in its name and the upload step asks for it", async ({ page }) => {
  await step(page, "More");
  await group(page, "CV or résumé");
  await page.getByLabel("Choose your CV (PDF)").setInputFiles({ name: "My CV 2026.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") });
  await expect(page.getByLabel("CV file name or link")).toHaveValue("/My%20CV%202026.pdf");
  await step(page, "Publish");
  await expect(page.getByText("My CV 2026.pdf")).toBeVisible();
});

test("after a reload you are back on the same step, with your ticks", async ({ page }) => {
  await step(page, "Publish");
  await page.getByLabel("Done: Make your copy").check();
  await page.reload();
  await expect(page.getByRole("heading", { level: 2, name: "Put it online" })).toBeVisible();
  await expect(page.getByLabel("Done: Make your copy")).toBeChecked();
});

test("imports an existing config and reports bad text", async ({ page }) => {
  await page.getByText("Continue from a file you already have").click();
  const box = page.getByLabel("Config file text");
  await box.fill("definePortfolio({ profile: { name: process.env.NAME } })");
  await page.getByRole("button", { name: "Import pasted text" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Line 1" })).toContainText("isn't plain data");
  await box.fill(`export default definePortfolio({
  preset: "videoCreator", // comment
  site: { url: "", language: "en", theme: "mono", colorMode: "dark", showModeToggle: true, showThemePicker: false, showPresetSwitcher: false, blog: false },
  profile: { name: 'Imported Sample', role: "Editor" },
});`);
  await page.getByRole("button", { name: "Import pasted text" }).click();
  await openFile(page);
  await expect(output(page)).toHaveValue(/name: "Imported Sample"/);
  await expect(output(page)).toHaveValue(/theme: "mono"/);
});

test("every step fits the screen and every field has a label", async ({ page }) => {
  for (const name of ["Template", "You", "Work", "More", "Publish"]) {
    await step(page, name);
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
    await expectNoHorizontalOverflow(page);
    const unlabeled = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")]
        .filter((el) => !el.labels?.length && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby"))
        .map((el) => el.outerHTML.slice(0, 120)),
    );
    expect(unlabeled, name).toEqual([]);
  }
});
