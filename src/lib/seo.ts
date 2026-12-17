import { fillName, portfolio } from "@/lib/config";
import type { Metadata } from "next";

/**
 * Metadata for a page other than the homepage. Next.js replaces (not merges)
 * openGraph and twitter objects, so every page builds the full set here;
 * otherwise link previews would show the homepage's URL and title.
 */
export function pageMetadata({ path, title, description, robots }: { path: string; title: string; description?: string; robots?: Metadata["robots"] }): Metadata {
  const { profile, site, hero } = portfolio;
  const fullTitle = `${title} | ${profile.name}`;
  const desc = description ?? fillName(hero.intro, profile.name);
  return {
    title,
    description: desc,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: profile.name, title: fullTitle, description: desc, locale: site.language.replace("-", "_") },
    twitter: { card: "summary_large_image", title: fullTitle, description: desc, creator: site.twitterHandle || undefined },
    ...(robots && { robots }),
  };
}
