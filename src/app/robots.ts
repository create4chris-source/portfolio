import { portfolio } from "@/lib/config";
import type { MetadataRoute } from "next";

/** /robots.txt: allow everything and point crawlers at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${portfolio.site.url}/sitemap.xml`,
    host: portfolio.site.url,
  };
}
