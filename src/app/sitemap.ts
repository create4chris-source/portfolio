import { portfolio } from "@/lib/config";
import { getSortedPosts, postSlug } from "@/lib/blog";
import { pageUrl } from "@/lib/site-url";
import { PRESET_META } from "@/presets";
import type { MetadataRoute } from "next";

// Built once at build time (also lets the site export as static files).
export const dynamic = "force-static";

/** /sitemap.xml, generated from portfolio.config.ts and your blog posts. */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = portfolio.site.blog ? getSortedPosts() : [];
  const newest = posts[0] ? new Date(posts[0].updatedAt ?? posts[0].publishedAt) : undefined;
  const entries: MetadataRoute.Sitemap = [{ url: pageUrl("/"), changeFrequency: "monthly", priority: 1 }];
  if (portfolio.site.blog) {
    entries.push({ url: pageUrl("/blog"), lastModified: newest, changeFrequency: "weekly", priority: 0.7 });
    for (const post of posts) {
      entries.push({
        url: pageUrl(`/blog/${postSlug(post)}`),
        lastModified: new Date(post.updatedAt ?? post.publishedAt),
        priority: 0.6,
      });
    }
  }
  if (portfolio.site.showPresetSwitcher) {
    entries.push({ url: pageUrl("/builder"), priority: 0.9 });
    for (const m of Object.values(PRESET_META)) entries.push({ url: pageUrl(`/presets/${m.slug}`), priority: 0.5 });
  }
  return entries;
}
