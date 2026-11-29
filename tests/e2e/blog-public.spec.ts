import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { features } from "../../src/lib/features";

/**
 * The public blog shell. These run with or without a database: without one the
 * index shows its "unavailable" message, the feed is empty and the sitemap
 * still lists every static page.
 */

const LOCALES = ["fa", "en"] as const;
const NAV_LABEL = { fa: "وبلاگ", en: "Blog" } as const;
const BLOG_OFF = "The public blog is switched off (src/lib/features.ts)";
const COMING_SOON = { fa: "به‌زودی", en: "Coming soon" } as const;

async function expectNoAxeViolations(page: import("@playwright/test").Page): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
}

for (const locale of LOCALES) {
  test.describe(`/${locale}/blog while the blog is switched off`, () => {
    test.skip(features.blog, "The public blog is on");

    test("the menu leads to a coming-soon page kept out of search results", async ({ page }) => {
      await page.goto(`/${locale}`);
      const nav = page.getByRole("navigation", { name: locale === "fa" ? "بخش‌ها" : "Sections" }).first();
      await nav.getByRole("link", { name: NAV_LABEL[locale], exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/blog$`));
      await expect(page.getByTestId("blog-coming-soon")).toContainText(COMING_SOON[locale]);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
      await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveCount(0);
      await expect(page.locator('a[aria-current="page"]').first()).toHaveAttribute("href", `/${locale}/blog`);
      await expect(page.getByRole("link", { name: locale === "fa" ? "رفتن به صفحه‌ی اصلی" : "Go to the homepage" })).toHaveAttribute("href", `/${locale}`);
    });

    test("has no automatically detectable WCAG 2.2 AA violations, day or night", async ({ page }) => {
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
        await page.goto(`/${locale}/blog`);
        await expect(page.getByTestId("blog-coming-soon")).toBeVisible();
        await expectNoAxeViolations(page);
      }
    });

    test("posts and the feed answer 404, and the sitemap has no blog", async ({ request }) => {
      expect((await request.get(`/${locale}/blog/any-post`)).status()).toBe(404);
      expect((await request.get(`/${locale}/feed.xml`)).status()).toBe(404);
      expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/blog");
    });
  });
}

for (const locale of LOCALES) {
  test.describe(`/${locale}/blog`, () => {
    test.skip(!features.blog, BLOG_OFF);
    test("is reachable from the site navigation", async ({ page }) => {
      await page.goto(`/${locale}`);
      const nav = page.getByRole("navigation", { name: locale === "fa" ? "بخش‌ها" : "Sections" }).first();
      const link = nav.getByRole("link", { name: NAV_LABEL[locale], exact: true });
      await expect(link).toHaveAttribute("href", `/${locale}/blog`);
    });

    test("renders its heading, canonical, hreflang and RSS link", async ({ page }) => {
      await page.goto(`/${locale}/blog`);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${locale}/blog$`));
      for (const lang of ["fa", "en", "x-default"]) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveCount(1);
      }
      await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute(
        "href",
        new RegExp(`/${locale}/feed\\.xml$`),
      );
      // The nav item marks the current page.
      await expect(page.locator('a[aria-current="page"]').first()).toHaveAttribute("href", `/${locale}/blog`);
    });

    test("shows posts or a clear empty state", async ({ page }) => {
      await page.goto(`/${locale}/blog`);
      const list = page.getByRole("list", { name: locale === "fa" ? "مقاله‌ها" : "Articles" });
      const empty = page.locator("main p[role=status]");
      await expect(list.or(empty)).toBeVisible();
    });

    test("has no automatically detectable WCAG 2.2 AA violations", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/${locale}/blog`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    });

    test("serves a well-formed RSS feed", async ({ request }) => {
      const response = await request.get(`/${locale}/feed.xml`);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/rss+xml");
      const body = await response.text();
      expect(body).toContain(`<language>${locale}</language>`);
      expect(body).toMatch(/<\/rss>$/);
    });
  });
}

test("a well-formed but unknown post renders the 404 page, marked noindex", async ({ page }) => {
  test.skip(!features.blog, BLOG_OFF);
  const response = await page.goto("/en/blog/this-post-does-not-exist");
  // The post streams after the static shell, so the status is already sent (200); Next marks the page noindex.
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "This page isn't on the map" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
});

test.describe("malformed blog URLs get a real 404 without touching the database", () => {
  for (const path of ["/en/blog/Not_A_Slug", "/fa/blog/two--dashes", "/en/blog/a/b", `/en/blog/${"a".repeat(81)}`]) {
    test(path.length > 40 ? "an over-long slug" : path, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(404);
    });
  }
});

test("the sitemap lists the home pages (and the blog index when it is on), and robots.txt hides the admin", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  if (features.blog) {
    expect(sitemap).toMatch(/\/fa\/blog<\/loc>/);
    expect(sitemap).toMatch(/\/en\/blog<\/loc>/);
  }
  expect(sitemap).toMatch(/\/fa<\/loc>/);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin/");
  expect(robots).toMatch(new RegExp("^Disallow: /admin$", "m"));
});
