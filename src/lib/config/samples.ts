import { PRESETS } from "@/presets";
import type { ContentKey, PortfolioContent, SectionToggles } from "./types";

/** JSON with sorted keys, so field order doesn't matter when comparing. */
function stable(value: unknown): string {
  return JSON.stringify(value, (_key, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)))
      : v,
  );
}

const presets = Object.values(PRESETS);
const LISTS = ["services", "experience", "education", "projects", "certifications", "testimonials"] as const;

/** Every sample entry (job, project, quote, ...) from the three presets. */
const sampleItems = Object.fromEntries(
  LISTS.map((key) => [key, new Set(presets.flatMap((p) => (p[key].items as unknown[]).map(stable)))]),
) as Record<(typeof LISTS)[number], Set<string>>;

// "Alex Example" was this template's sample name until December 2026.
const sampleNames = new Set(["Alex Example", ...presets.map((p) => p.profile.name)]);
const isSampleFile = (src?: string) => /^\/(samples|placeholders)\/|^\/cv-example\.pdf$/.test(src ?? "");
const isSampleLink = (url: string) => /your-(username|channel)|@example\.com/i.test(url);
const isSampleEmail = (email?: string) => /@example\.(com|org|net)$/i.test(email ?? "");

function isSampleItem(key: (typeof LISTS)[number], item: unknown): boolean {
  const { image, quote } = item as { image?: string; quote?: string };
  return sampleItems[key].has(stable(item)) || isSampleFile(image) || /\(sample quote\.\)/i.test(quote ?? "");
}

/** The same content with the leftover samples taken out. Empty sections hide on their own. */
export function removeSamples(content: PortfolioContent): PortfolioContent {
  const next = structuredClone(content);
  const samples = findSampleSections(next);
  for (const key of LISTS) next[key].items = (next[key].items as unknown[]).filter((item) => !isSampleItem(key, item)) as never;
  if (samples.includes("skills")) next.skills.groups = [];
  if (samples.includes("about")) next.about = { body: "" };
  if (isSampleFile(next.profile.avatar)) delete next.profile.avatar;
  if (isSampleFile(next.profile.cv?.url)) delete next.profile.cv;
  if (isSampleEmail(next.contact.email)) delete next.contact.email;
  next.socials = next.socials.filter((s) => !isSampleLink(s.url));
  return next;
}

/**
 * Which sections still contain sample content? This looks at the content
 * itself, so one leftover fake quote is found even when it was copied into
 * portfolio.config.ts by hand or by the config builder. Sections that are
 * switched off are skipped.
 */
export function findSampleSections(content: PortfolioContent, sections?: Partial<SectionToggles>): ContentKey[] {
  const found = new Set<ContentKey>();
  for (const key of LISTS) {
    if ((content[key]?.items as unknown[] | undefined)?.some((item) => isSampleItem(key, item))) found.add(key);
  }
  for (const key of ["about", "skills", "hero"] as const) {
    if (presets.some((p) => stable(p[key]) === stable(content[key]))) found.add(key);
  }
  const { profile } = content;
  if (sampleNames.has(profile?.name) || isSampleFile(profile?.avatar) || isSampleFile(profile?.cv?.url)) found.add("profile");
  if (isSampleEmail(content.contact?.email)) found.add("contact");
  if (content.socials?.some((s) => isSampleLink(s.url))) found.add("socials");
  return (Object.keys(content) as ContentKey[]).filter((key) => found.has(key) && (sections as Record<string, boolean> | undefined)?.[key] !== false);
}
