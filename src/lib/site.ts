import { defaultLocale, locales } from "@/i18n/config";

interface SiteEnv {
  SITE_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  NODE_ENV?: string;
}

const LOCAL_URL = "http://localhost:3000";

/**
 * The public origin used for canonical URLs, hreflang, the sitemap and
 * social images. Production builds must know it: SITE_URL, or Vercel's
 * production host. Falling back to localhost there would poison indexing.
 */
export function resolveSiteUrl(env: SiteEnv): URL {
  const explicit = env.SITE_URL?.trim();
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const raw = explicit || (vercel ? `https://${vercel}` : "");

  if (!raw) {
    if (env.NODE_ENV === "production") {
      throw new Error("SITE_URL is required for production builds (for example https://erfan.dev)");
    }
    return new URL(LOCAL_URL);
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`SITE_URL must be an absolute http(s) URL, received "${raw}"`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`SITE_URL must use http or https, received "${raw}"`);
  }
  return url;
}

export const siteUrl = resolveSiteUrl({
  SITE_URL: process.env.SITE_URL,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  NODE_ENV: process.env.NODE_ENV,
});

/**
 * hreflang map shared by page metadata and the sitemap so they cannot drift.
 * x-default is the default locale itself, not "/" (which redirects).
 */
export function languageAlternates(base: URL, path = ""): Record<string, string> {
  const entries = locales.map((locale) => [locale, new URL(`/${locale}${path}`, base).href]);
  return Object.fromEntries([...entries, ["x-default", new URL(`/${defaultLocale}${path}`, base).href]]);
}

interface VerificationEnv {
  GOOGLE_SITE_VERIFICATION?: string;
  BING_SITE_VERIFICATION?: string;
}

interface Verification {
  google?: string;
  other?: Record<string, string>;
}

const TOKEN = /^[\w-]+$/;

function token(name: string, value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (!TOKEN.test(trimmed)) {
    throw new Error(`${name} must be the token only (the content="…" value), not the whole <meta> tag`);
  }
  return trimmed;
}

/**
 * Ownership tokens for Google Search Console and Bing Webmaster Tools (HTML tag
 * method), rendered as <meta> tags on every public page. Read at build time.
 */
export function searchVerification(env: VerificationEnv): Verification | undefined {
  const google = token("GOOGLE_SITE_VERIFICATION", env.GOOGLE_SITE_VERIFICATION);
  const bing = token("BING_SITE_VERIFICATION", env.BING_SITE_VERIFICATION);
  if (!google && !bing) return undefined;
  return { ...(google ? { google } : {}), ...(bing ? { other: { "msvalidate.01": bing } } : {}) };
}
