import { expect, test, type Page } from "@playwright/test";

/** What stays put around the content: the theme, the footer and the header's links. */
// Next keeps the previous page in the document, hidden, so look only at what is visible.
const themeToggle = (page: Page) => page.locator('[data-testid="theme-toggle"]:visible');
const languageSwitch = (page: Page) => page.locator('[data-testid="language-switch"]:visible');
const TALL = { width: 1440, height: 1600 };

async function chooseTheme(page: Page, theme: "light" | "dark"): Promise<void> {
  // Retry until hydration has attached the handler.
  await expect(async () => {
    if ((await page.locator("html").getAttribute("data-theme")) !== theme) await themeToggle(page).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme, { timeout: 500 });
  }).toPass();
}

for (const path of ["", "/blog"]) {
  for (const [chosen, system] of [["dark", "light"], ["light", "dark"]] as const) {
    test(`"${path || "/"}" keeps a chosen ${chosen} theme through language changes on a ${system} system`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: system });
      await page.goto(`/en${path}`);
      await chooseTheme(page, chosen);
      for (const locale of ["fa", "en"]) {
        await languageSwitch(page).click();
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page.locator("html")).toHaveAttribute("data-theme", chosen);
        await expect(themeToggle(page)).toHaveAttribute("aria-pressed", String(chosen === "dark"));
      }
      await page.goBack();
      await expect(page.locator("html")).toHaveAttribute("lang", "fa");
      await expect(page.locator("html")).toHaveAttribute("data-theme", chosen);
    });
  }
}

test("without a choice the theme keeps following the system after a language change", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/en/blog");
  await languageSwitch(page).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "fa");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
  await expect(themeToggle(page)).toHaveAttribute("aria-pressed", "true");
});

for (const locale of ["fa", "en"]) {
  test(`/${locale}/blog: the current menu item fits on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`/${locale}/blog`);
    const box = await page.locator('header a[aria-current="page"]:visible').boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
  });

  test(`/${locale}/blog: the footer ends the page, even in a tall window`, async ({ page }) => {
    await page.setViewportSize(TALL);
    await page.goto(`/${locale}/blog`);
    // The page is as tall as the window, or taller once the list of articles outgrows it.
    const { bottom, pageHeight } = await page.locator("footer").evaluate((el) => ({
      bottom: el.getBoundingClientRect().bottom,
      pageHeight: document.documentElement.scrollHeight,
    }));
    expect(pageHeight).toBeGreaterThanOrEqual(TALL.height);
    expect(Math.abs(bottom - pageHeight)).toBeLessThan(1);
  });

  test(`/${locale}/blog: the name in the header leads home`, async ({ page }) => {
    await page.goto(`/${locale}/blog`);
    await page.locator("header").first().locator(".display").click();
    await expect(page).toHaveURL(new RegExp(`/${locale}$`));
  });
}
