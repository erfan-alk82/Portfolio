/**
 * Public switches. The blog is built and the admin keeps working (drafts can be
 * written and published ahead of time), but visitors only see a "coming soon"
 * page until `blog` is true: no posts, no feed, nothing in the sitemap.
 * Switched off at the owner's request (2026-11-29).
 */
export const features = { blog: false } as const;
