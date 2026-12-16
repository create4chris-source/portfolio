import { portfolio } from "@/lib/config";
import { PRESET_META } from "@/presets";
import { allPosts } from "content-collections";
import type { MetadataRoute } from "next";

// Built once at build time (also lets the site export as static files).
export const dynamic = "force-static";

/** /sitemap.xml, generated from portfolio.config.ts and your blog posts. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = portfolio.site.url;
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [{ url: base, lastModified: now, changeFrequency: "monthly", priority: 1 }];
  if (portfolio.site.blog) {
    entries.push({ url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
    for (const post of allPosts) {
      entries.push({
        url: `${base}/blog/${post._meta.path.replace(/\.mdx$/, "")}`,
        lastModified: new Date(post.updatedAt ?? post.publishedAt),
        priority: 0.6,
      });
    }
  }
  if (portfolio.site.showPresetSwitcher) {
    for (const m of Object.values(PRESET_META)) {
      entries.push({ url: `${base}/presets/${m.slug}`, lastModified: now, priority: 0.5 });
    }
  }
  return entries;
}
