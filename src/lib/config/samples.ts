import { PRESETS } from "@/presets";
import type { ContentKey, PortfolioContent, SectionToggles } from "./types";

/** JSON with sorted keys and no empty fields, so entries compare equal however they were saved. */
function stable(value: unknown): string {
  return JSON.stringify(value, (_key, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== "" && !(Array.isArray(x) && !x.length)).sort(([a], [b]) => (a < b ? -1 : 1)))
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

type Item = Record<string, unknown>;
type ListKey = (typeof LISTS)[number];

/** Parts of an entry that are easy to overlook after typing your own name or title over it. */
const PARTS = ["description", "highlights", "image", "logo", "video", "credentialId", "quote"] as const;
const sampleParts = new Map<string, Set<string>>(
  LISTS.flatMap((key) =>
    PARTS.map((part) => [`${key}.${part}`, new Set(presets.flatMap((p) => (p[key].items as unknown[] as Item[]).filter((x) => x[part]).map((x) => stable(x[part]))))] as const),
  ),
);
const isExampleUrl = (url: unknown) => typeof url === "string" && /^https?:\/\/(www\.)?example\.com\b/i.test(url);

/** A copy of an entry without its made-up parts. What the person typed is never touched. */
function withoutSampleParts(key: ListKey, item: Item): Item {
  const next = { ...item };
  for (const part of PARTS) {
    const value = next[part];
    const isSample = sampleParts.get(`${key}.${part}`)!.has(stable(value)) || ((part === "image" || part === "logo") && isSampleFile(value as string)) || (part === "quote" && /\(sample quote\.\)/i.test(String(value)));
    // Descriptions and quotes are required text, so they become empty instead of missing.
    if (value && isSample) {
      if (part === "description" || part === "quote") next[part] = "";
      else delete next[part];
    }
  }
  if (isExampleUrl(next.href)) delete next.href;
  if (Array.isArray(next.links)) next.links = next.links.filter((l: Item) => !isExampleUrl(l.href));
  return next;
}

/** An entry nobody changed. */
const isUntouched = (key: ListKey, item: unknown) => sampleItems[key].has(stable(item));
const hasSampleParts = (key: ListKey, item: unknown) => isUntouched(key, item) || stable(withoutSampleParts(key, item as Item)) !== stable(item);

/** Untouched entries go; edited ones stay, minus their made-up parts. */
const cleanItems = (key: ListKey, items: unknown[]) =>
  items.filter((item) => !isUntouched(key, item)).map((item) => withoutSampleParts(key, item as Item)).filter((item) => key !== "testimonials" || item.quote);

/** Sample text either says so ("Sample case studies") or is word for word from a preset. */
const isSampleText = (text: string | undefined, from: (p: PortfolioContent) => string | undefined) =>
  Boolean(text) && (/\bsample (text|projects|case studies|films)\b|replace this (sentence|text)|placeholder text/i.test(text!) || presets.some((p) => from(p) === text));
const isSampleHighlight = (h: unknown) => presets.some((p) => p.about.highlights?.some((x) => stable(x) === stable(h)));
const isSampleSubtitle = (s?: string) => /\bsample\b/i.test(s ?? "");
const isSampleAbout = (body?: string) => isSampleText(body, (p) => p.about.body) || /^Write a short story about yourself here/.test(body ?? "");

/** The same content with the leftover samples taken out. Empty sections hide on their own. */
export function removeSamples(content: PortfolioContent): PortfolioContent {
  const next = structuredClone(content);
  const { profile, hero, about } = next;
  for (const key of LISTS) {
    next[key].items = cleanItems(key, next[key].items) as never;
    if (isSampleSubtitle(next[key].subtitle)) delete next[key].subtitle;
  }
  if (findSampleSections(next).includes("skills")) next.skills.groups = [];
  if (isSampleFile(profile.avatar)) delete profile.avatar;
  if (isSampleFile(profile.cv?.url)) delete profile.cv;
  if (profile.location === "Example City") delete profile.location;
  if (isSampleText(hero.greeting, (p) => p.hero.greeting)) hero.greeting = "Hi, I'm {firstName}";
  if (isSampleText(hero.intro, (p) => p.hero.intro)) hero.intro = "";
  if (hero.video && presets.some((p) => p.hero.video?.url === hero.video!.url)) {
    delete hero.video;
    hero.buttons = hero.buttons?.filter((b) => b.href !== "#hero-video");
  }
  if (isSampleAbout(about.body)) about.body = "";
  about.highlights = about.highlights?.filter((h) => !isSampleHighlight(h));
  if (isSampleFile(about.photo?.src)) delete about.photo;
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
    const section = content[key];
    if ((section?.items as unknown[] | undefined)?.some((item) => hasSampleParts(key, item)) || (section?.items.length && isSampleSubtitle(section.subtitle))) found.add(key);
  }
  if (presets.some((p) => stable(p.skills) === stable(content.skills))) found.add("skills");
  const { hero, about } = content;
  if (isSampleText(hero?.greeting, (p) => p.hero.greeting) || isSampleText(hero?.intro, (p) => p.hero.intro) || (hero?.video && presets.some((p) => p.hero.video?.url === hero.video!.url))) found.add("hero");
  if (isSampleAbout(about?.body) || isSampleFile(about?.photo?.src) || about?.highlights?.some(isSampleHighlight)) found.add("about");
  const { profile } = content;
  if (sampleNames.has(profile?.name) || isSampleFile(profile?.avatar) || isSampleFile(profile?.cv?.url) || profile?.location === "Example City") found.add("profile");
  if (isSampleEmail(content.contact?.email)) found.add("contact");
  if (content.socials?.some((s) => isSampleLink(s.url))) found.add("socials");
  return (Object.keys(content) as ContentKey[]).filter((key) => found.has(key) && (sections as Record<string, boolean> | undefined)?.[key] !== false);
}
