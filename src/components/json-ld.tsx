import type { ResolvedPortfolio } from "@/lib/config";
import { isExternalUrl, withBase } from "@/lib/utils";

/** Structured data so search engines understand who this site is about. */
export function JsonLd({ p }: { p: ResolvedPortfolio }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: p.profile.name,
    jobTitle: p.profile.role,
    url: p.site.url,
    ...(p.profile.avatar && { image: new URL(withBase(p.profile.avatar), p.site.url).toString() }),
    ...(p.profile.location && { address: { "@type": "PostalAddress", addressLocality: p.profile.location } }),
    sameAs: p.socials.map((s) => s.url).filter(isExternalUrl),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
