/**
 * Tests for the config builder (/builder). The important promise: whatever
 * the form produces is a valid portfolio.config.ts that type-checks, runs,
 * and gives back exactly the data that went in.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { after, before, describe, it } from "node:test";
import userConfig from "../portfolio.config";
import { generateConfigSource, quote } from "@/lib/builder/generate";
import { coerceState, DEFAULT_SITE, stateFromPreset, toConfig, type BuilderState } from "@/lib/builder/model";
import { ConfigParseError, parseConfigSource } from "@/lib/builder/parse";
import { PRESET_NAMES, SECTION_IDS, type PortfolioConfig } from "@/lib/config/types";
import { resolvePortfolio } from "@/lib/config";
import { PRESETS } from "@/presets";

const ROOT = process.cwd();
let dir = "";
let n = 0;

/** Write a generated file inside the repo (so "@/..." imports resolve) and import it. */
async function evaluate(source: string): Promise<PortfolioConfig> {
  const file = path.join(dir, `gen-${n++}.config.ts`);
  writeFileSync(file, source);
  return (await import(pathToFileURL(file).href)).default as PortfolioConfig;
}

const tricky = [
  'She said "hi"',
  "It's fine",
  "back\\slash and \\n literal",
  "line one\nline two\r\nthree\ttab",
  "template ${notCode} and `ticks`",
  "close comment */ and open /*",
  "</script><script>alert(1)</script>",
  "emoji 🎬 and accents é ü ñ, Ωmega",
  "separators \u2028 and \u2029",
  "\u0000 null and \u001b escape",
];

function trickyState(): BuilderState {
  const s = stateFromPreset("developer");
  s.content.profile.name = tricky[0]!;
  s.content.profile.role = tricky[1]!;
  s.content.hero.intro = tricky.join(" | ");
  s.content.about.body = tricky[3]!;
  s.content.projects.items[0]!.description = tricky[4]!;
  s.content.projects.items[0]!.tags = tricky.slice(5);
  s.content.contact.message = tricky[2]!;
  s.content.testimonials.items[0]!.quote = tricky[6]!;
  s.site.keywords = [tricky[7]!, tricky[8]!];
  s.site.theme = "orchid";
  s.site.colorMode = "dark";
  s.sections.testimonials = false;
  s.sections.services = false;
  return s;
}

before(() => {
  dir = mkdtempSync(path.join(ROOT, ".tmp-builder-test-"));
});
after(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("builder: presets round-trip", () => {
  for (const preset of PRESET_NAMES) {
    it(`${preset}: form data equals the preset`, () => {
      const config = toConfig(stateFromPreset(preset));
      const { preset: p, site, sections, sectionOrder, ...content } = config;
      assert.equal(p, preset);
      assert.deepStrictEqual(content, PRESETS[preset]);
      assert.deepStrictEqual(site, DEFAULT_SITE);
      assert.deepStrictEqual(Object.keys(sections), [...SECTION_IDS]);
      assert.equal(sectionOrder, undefined);
    });

    it(`${preset}: generated file runs and gives back the same config`, async () => {
      const config = toConfig(stateFromPreset(preset));
      const evaluated = await evaluate(generateConfigSource(config));
      assert.deepStrictEqual(evaluated, config);
      // Sample content is still sample content after a trip through the builder.
      if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") assert.equal(resolvePortfolio(evaluated).sampleSections.length, 12);
    });

    it(`${preset}: importing the generated file gives back the same form data`, () => {
      const config = toConfig(stateFromPreset(preset));
      const parsed = parseConfigSource(generateConfigSource(config));
      assert.deepStrictEqual(toConfig(coerceState(parsed)), config);
    });
  }
});

describe("builder: escaping", () => {
  it("quote() output evaluates back to the same text", () => {
    for (const s of tricky) assert.equal(JSON.parse(quote(s)), s);
  });

  it("strings with quotes, backslashes, newlines and ${} survive a real import", async () => {
    const config = toConfig(trickyState());
    const evaluated = await evaluate(generateConfigSource(config));
    assert.deepStrictEqual(evaluated, config);
    assert.equal(evaluated.profile!.name, tricky[0]);
    assert.equal(evaluated.hero!.intro, tricky.join(" | "));
  });

  it("strings survive the importer too", () => {
    const config = toConfig(trickyState());
    assert.deepStrictEqual(toConfig(coerceState(parseConfigSource(generateConfigSource(config)))), config);
  });
});

describe("builder: cleaning", () => {
  it("drops empty optional fields and empty entries", () => {
    const s = stateFromPreset("designer");
    s.content.profile.location = "   ";
    s.content.profile.cv = { url: "", label: "Download" };
    s.content.projects.items.push({ title: "", description: "" });
    s.content.socials.push({ icon: "github", url: " " });
    s.content.experience.items[0]!.end = "";
    s.content.experience.items[0]!.highlights = ["", "  "];
    s.content.skills.groups.push({ name: "Empty", skills: [] });
    s.content.hero.buttons = [{ label: "", href: "" }];
    const c = toConfig(s);
    assert.equal("location" in c.profile!, false);
    assert.equal("cv" in c.profile!, false);
    assert.equal(c.projects!.items.length, PRESETS.designer.projects.items.length);
    assert.equal(c.socials!.length, PRESETS.designer.socials.length);
    assert.equal("end" in c.experience!.items[0]!, false);
    assert.equal("highlights" in c.experience!.items[0]!, false);
    assert.ok(c.skills!.groups.every((g) => g.skills.length > 0));
    assert.equal("buttons" in c.hero!, false);
  });

  it("an added entry appears in the output", () => {
    const s = stateFromPreset("developer");
    s.content.education.items.push({ school: "Sample Night School", degree: "Certificate in Testing" });
    const c = toConfig(s);
    assert.deepStrictEqual(c.education!.items.at(-1), { school: "Sample Night School", degree: "Certificate in Testing" });
  });

  it("garbage input (bad localStorage, odd imports) never throws", () => {
    for (const raw of [null, 42, "x", [], { preset: "nope", site: 5, sections: "a", profile: [], projects: { items: "x" }, socials: [1, null, { icon: "zzz", url: 9 }] }]) {
      const config = toConfig(coerceState(raw));
      assert.ok(PRESET_NAMES.includes(config.preset));
      assert.equal(typeof config.profile!.name, "string");
    }
    const odd = toConfig(coerceState({ socials: [{ icon: "zzz", url: "https://example.com" }] }));
    assert.equal(odd.socials![0]!.icon, "website");
  });
});

describe("builder: importer", () => {
  it("reads the template's own portfolio.config.ts (comments and all)", () => {
    const parsed = parseConfigSource(readFileSync(path.join(ROOT, "portfolio.config.ts"), "utf8"));
    assert.deepStrictEqual(parsed, JSON.parse(JSON.stringify(userConfig)));
  });

  it("accepts single quotes, backticks, + joins, trailing commas and comments", () => {
    const parsed = parseConfigSource(`export default definePortfolio({
      preset: 'designer', // comment
      /* block */ profile: { name: 'It\\'s me', role: \`Designer\`, },
      about: { body: "one " + 'two' },
      sections: { hero: true, about: false, },
    } as const);`) as Record<string, Record<string, unknown>>;
    assert.equal(parsed.preset, "designer");
    assert.equal(parsed.profile!.name, "It's me");
    assert.equal(parsed.about!.body, "one two");
    assert.equal(parsed.sections!.about, false);
  });

  it("refuses anything that isn't plain data, with a line number", () => {
    const bad = [
      "definePortfolio({ profile: { name: process.env.NAME } })",
      "definePortfolio({ profile: { name: fetch('https://example.com') } })",
      "definePortfolio({ about: { body: `hi ${1 + 1}` } })",
      "definePortfolio({ ...other })",
      "definePortfolio({\n  profile: { name: \"missing quote }\n})",
      "just some text",
    ];
    for (const src of bad) {
      assert.throws(() => parseConfigSource(src), (e: unknown) => e instanceof ConfigParseError && /^Line \d+:/.test(e.message), src);
    }
  });

  it("ignores __proto__ keys", () => {
    const parsed = parseConfigSource('definePortfolio({ "__proto__": { polluted: true }, preset: "developer" })');
    assert.equal(({} as Record<string, unknown>).polluted, undefined);
    assert.equal((parsed as Record<string, unknown>).polluted, undefined);
  });
});

describe("builder: generated files type-check", () => {
  it("tsc accepts every generated file", { timeout: 120_000 }, () => {
    const states = [...PRESET_NAMES.map((p) => stateFromPreset(p)), trickyState(), coerceState({ preset: "videoCreator", socials: [{ url: "x" }] })];
    states.forEach((s, i) => writeFileSync(path.join(dir, `check-${i}.config.ts`), generateConfigSource(toConfig(s))));
    writeFileSync(
      path.join(dir, "tsconfig.json"),
      JSON.stringify({ extends: "../tsconfig.json", compilerOptions: { incremental: false, noEmit: true }, include: ["check-*.ts"] }),
    );
    const tsc = path.join(ROOT, "node_modules", "typescript", "bin", "tsc");
    try {
      execFileSync(process.execPath, [tsc, "-p", path.join(dir, "tsconfig.json")], { cwd: ROOT, stdio: "pipe" });
    } catch (e) {
      const err = e as { stdout?: Buffer };
      assert.fail(`tsc failed:\n${err.stdout?.toString()}`);
    }
  });

  it("tsc still catches a broken file (so the check above means something)", { timeout: 120_000 }, () => {
    const broken = generateConfigSource(toConfig(stateFromPreset("developer"))).replace('theme: "ocean"', 'theme: "neon"');
    writeFileSync(path.join(dir, "check-broken.config.ts"), broken);
    const tsc = path.join(ROOT, "node_modules", "typescript", "bin", "tsc");
    assert.throws(() => execFileSync(process.execPath, [tsc, "-p", path.join(dir, "tsconfig.json")], { cwd: ROOT, stdio: "pipe" }));
    rmSync(path.join(dir, "check-broken.config.ts"));
  });
});
