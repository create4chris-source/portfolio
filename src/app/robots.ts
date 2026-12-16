import { portfolio } from "@/lib/config";
import type { MetadataRoute } from "next";

// Built once at build time (also lets the site export as static files).
export const dynamic = "force-static";

/** /robots.txt: allow everything and point crawlers at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${portfolio.site.url}/sitemap.xml`,
    host: portfolio.site.url,
  };
}
