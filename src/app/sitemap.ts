import type { MetadataRoute } from "next";
import { caseStudies } from "@/content";
import { buildSitemap } from "@/lib/blog/sitemap";
import { features } from "@/lib/features";
import { siteUrl } from "@/lib/site";
import { listPublished } from "@/server/blog/queries";

/**
 * Rendered per request (posts are published at runtime).
 * - DATABASE_URL intentionally unset: there is no blog, so the static pages are listed.
 * - Blog switched off (lib/features.ts): no blog URLs and no database read.
 * - Database failing: throw (a 500), so crawlers keep the last good sitemap instead of
 *   receiving one that silently dropped every post.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", ...caseStudies.map((study) => `/case-studies/${study.slug}`)];
  if (!features.blog) return buildSitemap(siteUrl, pages, []);
  const posts = await listPublished();
  if (posts.status === "unavailable") throw new Error("Sitemap unavailable: the blog database cannot be reached");
  return buildSitemap(siteUrl, [...pages, "/blog"], posts.items);
}
