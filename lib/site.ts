/**
 * The public address of the site, used for link previews, the sitemap and robots.txt.
 * On Vercel this is the production domain automatically (your custom domain once it's added);
 * set SITE_URL to override it.
 */
export const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
