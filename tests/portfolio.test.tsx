/**
 * Fast checks for the config system. Run with: pnpm test
 * They render the page to HTML for every preset, theme and section toggle.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import userConfig from "../portfolio.config";
import { Portfolio } from "@/components/portfolio";
import { parseVideoUrl } from "@/components/media/video-embed";
import { isSectionVisible, resolvePortfolio } from "@/lib/config";
import {
  PRESET_NAMES,
  SECTION_IDS,
  THEME_NAMES,
  type PortfolioConfig,
} from "@/lib/config/types";
import { cleanContent, stateFromPreset } from "@/lib/builder/model";
import { githubLinks } from "@/lib/builder/github";
import { findSampleSections, removeSamples } from "@/lib/config/samples";
import { THEMES } from "@/lib/themes";
import { PRESETS } from "@/presets";

const allOn = Object.fromEntries(SECTION_IDS.map((id) => [id, true])) as PortfolioConfig["sections"];
// Always the template's own sample content, so these tests still pass after
// someone fills in portfolio.config.ts.
const base: PortfolioConfig = { ...structuredClone(PRESETS.developer), preset: "developer", site: { ...userConfig.site, url: "", showPresetSwitcher: false }, sections: allOn };
const render = (c: PortfolioConfig, opts = {}) =>
  renderToStaticMarkup(<Portfolio p={resolvePortfolio(c, opts)} />);
const hasSection = (html: string, id: string) => html.includes(`id="${id}"`);

describe("presets", () => {
  for (const preset of PRESET_NAMES) {
    it(`${preset}: every section renders`, () => {
      const html = render({ ...base, preset }, { presetOnly: true });
      for (const id of SECTION_IDS) assert.ok(hasSection(html, id), `missing #${id}`);
      assert.ok(html.includes(PRESETS[preset].profile.name));
    });
  }
});

describe("themes", () => {
  const css = readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
  for (const theme of THEME_NAMES) {
    it(`${theme}: has picker entry and CSS (or is the base theme)`, () => {
      assert.ok(THEMES.some((t) => t.name === theme));
      if (theme !== "mono") {
        assert.ok(css.includes(`[data-theme="${theme}"]`), "light CSS");
        assert.ok(css.includes(`.dark[data-theme="${theme}"]`), "dark CSS");
      }
      const p = resolvePortfolio({ ...base, site: { ...base.site, theme } });
      assert.equal(p.site.theme, theme);
    });
  }
});

describe("section toggles", () => {
  for (const id of SECTION_IDS) {
    it(`turning off ${id} hides only ${id}`, () => {
      const html = render({ ...base, sections: { ...allOn, [id]: false } });
      assert.ok(!hasSection(html, id), `#${id} still shown`);
      for (const other of SECTION_IDS.filter((s) => s !== id)) {
        assert.ok(hasSection(html, other), `#${other} disappeared`);
      }
    });
  }

  it("empty sections hide automatically", () => {
    const c: PortfolioConfig = {
      ...base,
      services: { items: [] },
      experience: { items: [] },
      education: { items: [] },
      projects: { items: [] },
      certifications: { items: [] },
      testimonials: { items: [] },
      skills: { groups: [{ skills: [] }] },
      about: { body: "  " },
    };
    const html = render(c);
    for (const id of ["services", "experience", "education", "projects", "certifications", "testimonials", "skills", "about"]) {
      assert.ok(!hasSection(html, id), `empty #${id} shown`);
    }
    assert.ok(hasSection(html, "hero"));
    assert.ok(hasSection(html, "contact"));
  });

  it("sectionOrder changes the order", () => {
    const html = render({ ...base, sectionOrder: ["contact", "hero"] });
    assert.ok(html.indexOf('id="contact"') < html.indexOf('id="hero"'));
    assert.ok(html.indexOf('id="hero"') < html.indexOf('id="about"'));
  });
});

describe("config merging", () => {
  it("lists sections still using preset sample content", () => {
    const p = resolvePortfolio({ ...base, site: { ...base.site, showPresetSwitcher: false } });
    if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return;
    assert.ok(p.sampleSections.includes("projects"));
    assert.ok(p.sampleSections.includes("profile"), "the sample name is still there");
  });

  it("finds one leftover sample quote, and clears a section once it is yours", () => {
    if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return;
    const mine = { quote: "Turned up on time.", name: "Test Client" };
    const leftover = PRESETS.designer.testimonials.items[1]!;
    const check = (items: (typeof mine)[]) => resolvePortfolio({ ...base, testimonials: { items } }).sampleSections.includes("testimonials");
    assert.equal(check([mine, leftover]), true);
    assert.equal(check([mine]), false);
    const off = resolvePortfolio({ ...base, sections: { ...allOn, testimonials: false } });
    assert.ok(!off.sampleSections.includes("testimonials"), "switched-off sections are not a problem");
  });

  it("your values replace the preset's", () => {
    const p = resolvePortfolio({ ...base, profile: { name: "Test Person", role: "Tester" } });
    assert.equal(p.profile.name, "Test Person");
    assert.ok(isSectionVisible(p, "hero"));
  });

  it("site url falls back and loses trailing slash", () => {
    const p = resolvePortfolio({ ...base, site: { ...base.site, url: "https://example.com/" } });
    if (!process.env.NEXT_PUBLIC_SITE_URL) assert.equal(p.site.url, "https://example.com");
  });
});

describe("removing samples", () => {
  it("takes out every sample but keeps what the person added", () => {
    const content = structuredClone(PRESETS.designer);
    content.profile = { ...content.profile, name: "Test Person" };
    content.hero.intro = "My own words.";
    const mine = { title: "Mine", description: "My project" };
    content.projects.items.push(mine);
    const cleaned = removeSamples(content);
    assert.deepEqual(cleaned.projects.items, [mine]);
    assert.deepEqual(cleaned.testimonials.items, []);
    assert.deepEqual(cleaned.socials, []);
    assert.equal(cleaned.profile.avatar, undefined);
    assert.deepEqual(findSampleSections(cleaned), []);
  });
});

describe("removing samples from entries someone typed over", () => {
  it("keeps the entry and drops only the made-up parts", () => {
    const content = stateFromPreset("developer").content;
    Object.assign(content.projects.items[0]!, { title: "My real shop", description: "I built this." });
    Object.assign(content.experience.items[0]!, { company: "Real Co", role: "Editor" });
    Object.assign(content.testimonials.items[0]!, { quote: "Lovely to work with.", name: "Real Client" });
    const cleaned = cleanContent(removeSamples(content));
    assert.equal(cleaned.projects.items.length, 1);
    assert.equal(cleaned.projects.items[0]!.title, "My real shop");
    assert.equal(cleaned.projects.items[0]!.description, "I built this.");
    assert.equal(cleaned.projects.items[0]!.image, undefined);
    assert.equal(cleaned.experience.items.length, 1);
    assert.equal(cleaned.experience.items[0]!.company, "Real Co");
    assert.equal(cleaned.experience.items[0]!.logo, undefined);
    assert.equal(cleaned.experience.items[0]!.highlights, undefined);
    assert.equal(cleaned.testimonials.items[0]!.quote, "Lovely to work with.");
    assert.deepEqual(findSampleSections(cleaned), ["profile"]);
  });

  for (const preset of PRESET_NAMES) {
    it(`${preset}: changing only the first field never loses an entry`, () => {
      const content = stateFromPreset(preset).content;
      content.projects.items.forEach((x, i) => (x.title = `Mine ${i}`));
      content.experience.items.forEach((x, i) => (x.company = `Mine ${i}`));
      content.education.items.forEach((x, i) => (x.school = `Mine ${i}`));
      content.services.items.forEach((x, i) => (x.title = `Mine ${i}`));
      content.certifications.items.forEach((x, i) => (x.name = `Mine ${i}`));
      const cleaned = cleanContent(removeSamples(content));
      for (const key of ["projects", "experience", "education", "services", "certifications"] as const) assert.equal(cleaned[key].items.length, content[key].items.length, key);
      assert.deepEqual(findSampleSections(cleaned), ["profile"]);
    });
  }
});

describe("removing samples from an untouched form", () => {
  for (const preset of PRESET_NAMES) {
    it(`${preset}: nothing made up is left except the name`, () => {
      // The form stores empty lists where a preset has nothing, so go through it.
      const cleaned = cleanContent(removeSamples(stateFromPreset(preset).content));
      assert.deepEqual(findSampleSections(cleaned), ["profile"]);
      cleaned.profile.name = "Test Person";
      assert.deepEqual(findSampleSections(cleaned), []);
      assert.doesNotMatch(JSON.stringify(cleaned), /sample|placeholder|pretend|example|acme|globex/i);
      assert.equal(cleaned.about.highlights, undefined);
    });
  }
});

describe("GitHub links", () => {
  it("handles names, @names and pasted addresses, and refuses anything else", () => {
    for (const user of ["janedoe", " @janedoe ", "https://github.com/janedoe/some-repo", "github.com/janedoe"]) {
      assert.equal(githubLinks({ user, repo: "" })?.site, "https://janedoe.github.io/", user);
    }
    for (const user of ["", "a b", "-x", "x-", "jane--doe", "../evil", "x".repeat(40)]) assert.equal(githubLinks({ user, repo: "" }), null, user);
    assert.equal(githubLinks({ user: "janedoe", repo: "a/b" }), null);
  });
});

describe("media", () => {
  it("parses video urls", () => {
    assert.deepEqual(parseVideoUrl("https://www.youtube.com/watch?v=aqz-KE-bpKQ"), { kind: "youtube", id: "aqz-KE-bpKQ" });
    assert.deepEqual(parseVideoUrl("https://youtu.be/aqz-KE-bpKQ?t=3"), { kind: "youtube", id: "aqz-KE-bpKQ" });
    assert.deepEqual(parseVideoUrl("https://www.youtube.com/shorts/aqz-KE-bpKQ"), { kind: "youtube", id: "aqz-KE-bpKQ" });
    assert.deepEqual(parseVideoUrl("https://vimeo.com/76979871"), { kind: "vimeo", id: "76979871" });
    assert.deepEqual(parseVideoUrl("/videos/a.mp4"), { kind: "file", src: "/videos/a.mp4" });
  });

  it("every local image, video and CV path exists in /public", () => {
    const sources = [userConfig, ...Object.values(PRESETS)];
    const paths = new Set<string>();
    JSON.stringify(sources, (_k, v) => {
      if (typeof v === "string" && /^\/[\w\-/.]+\.(jpe?g|png|webp|svg|gif|mp4|webm|pdf)$/i.test(v)) paths.add(v);
      return v;
    });
    assert.ok(paths.size > 10);
    for (const p of paths) assert.ok(existsSync(path.join(process.cwd(), "public", p)), `missing public${p}`);
  });

  it("external links open in a new tab safely", () => {
    const html = render(base);
    const external = html.match(/<a[^>]+href="https?:[^"]+"[^>]*>/g) ?? [];
    assert.ok(external.length > 0);
    for (const tag of external) {
      assert.ok(tag.includes('target="_blank"') && tag.includes("noopener"), tag);
    }
  });
});

it("withBase adds the sub-folder only to local paths", async () => {
  const { withBase } = await import("../src/lib/utils");
  const prev = process.env.NEXT_PUBLIC_BASE_PATH;
  process.env.NEXT_PUBLIC_BASE_PATH = "/portfolio";
  try {
    assert.equal(withBase("/cv.pdf"), "/portfolio/cv.pdf");
    assert.equal(withBase("/portfolio/cv.pdf"), "/portfolio/cv.pdf");
    assert.equal(withBase("https://example.com/a.png"), "https://example.com/a.png");
    assert.equal(withBase("//cdn.example.com/a.png"), "//cdn.example.com/a.png");
    assert.equal(withBase("#contact"), "#contact");
    assert.equal(withBase("mailto:hi@example.com"), "mailto:hi@example.com");
    assert.equal(withBase(undefined), undefined);
    delete process.env.NEXT_PUBLIC_BASE_PATH;
    assert.equal(withBase("/cv.pdf"), "/cv.pdf");
  } finally {
    if (prev === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH;
    else process.env.NEXT_PUBLIC_BASE_PATH = prev;
  }
});

it("blog pages link to /blog for page 1 and /blog/page/N after", async () => {
  const { blogPageHref } = await import("../src/components/blog-list");
  assert.equal(blogPageHref(1), "/blog");
  assert.equal(blogPageHref(2), "/blog/page/2");
});
