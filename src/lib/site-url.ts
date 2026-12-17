import { portfolio } from "@/lib/config";

/**
 * Full public URL for a page, e.g. pageUrl("/blog") -> "https://you.com/blog".
 * Static exports (GitHub Pages) serve folders, so their URLs end in "/" and
 * we match that to avoid redirects in the sitemap.
 */
export function pageUrl(path: string): string {
  const slash = process.env.STATIC_EXPORT === "true";
  const clean = path.replace(/\/+$/, "");
  return `${portfolio.site.url}${clean}${slash || !clean ? "/" : ""}`;
}
