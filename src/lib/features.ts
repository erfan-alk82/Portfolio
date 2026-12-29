/**
 * Public switches. With `blog` false the admin keeps working, but visitors only
 * see a "coming soon" page: no posts, no feed, nothing in the sitemap.
 * Switched on at the owner's request (2026-12-29).
 */
export const features = { blog: true } as const;
