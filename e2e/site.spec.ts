import { expect, test } from "@playwright/test";

/** The shared frame: header, phone menu, contact and the color themes. */
test("header links lead to the sections", async ({ page, isMobile }) => {
  await page.goto("");
  if (isMobile) {
    const menu = page.getByRole("navigation", { name: "Menu" });
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "Contact" }).click();
    await expect(menu).toBeHidden();
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" }).click();
  }
  await expect(page.locator("#contact-heading")).toBeInViewport();
});

test("the phone menu closes with Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await page.goto("");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("navigation", { name: "Menu" })).toBeHidden();
});

test("section links in the header also work from the blog", async ({ page, isMobile }) => {
  await page.goto("blog/");
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await expect(page.locator("#projects-heading")).toBeInViewport();
});

test("the email address can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("");
  await page.getByRole("button", { name: "Copy address" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("hello@example.com");
});

test("each theme changes the color of the whole opening screen", async ({ page }) => {
  await page.goto("");
  const colors = await page.evaluate(() =>
    ["mono", "ocean", "forest", "sunset", "orchid"].map((t) => {
      document.documentElement.dataset.theme = t;
      return getComputedStyle(document.getElementById("hero")!).backgroundColor;
    }),
  );
  expect(new Set(colors).size).toBe(5);
});

test("a very long headline still fits the screen", async ({ page }) => {
  await page.goto("");
  await page.locator("#hero-heading").evaluate((el) => (el.textContent = "Donaudampfschifffahrtsgesellschaft"));
  const { scroll, width } = await page.locator("#hero-heading").evaluate((el) => ({ scroll: el.scrollWidth, width: el.clientWidth }));
  expect(scroll).toBeLessThanOrEqual(width);
});
