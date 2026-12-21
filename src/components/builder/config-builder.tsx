"use client";

import { CheckField, Group, inputClass, ListField, Repeater, SelectField, smallButton, TextField } from "@/components/builder/fields";
import { generateConfigSource } from "@/lib/builder/generate";
import { cleanContent, COLOR_MODES, coerceContent, coerceState, stateFromPreset, toConfig, type BuilderState } from "@/lib/builder/model";
import { findSampleSections } from "@/lib/config/samples";
import { parseConfigSource } from "@/lib/builder/parse";
import {
  PRESET_NAMES,
  SECTION_IDS,
  SERVICE_ICONS,
  SOCIAL_ICONS,
  THEME_NAMES,
  type ListSection,
  type PortfolioContent,
  type PresetName,
} from "@/lib/config/types";
import { PRESET_META } from "@/presets";
import { cn, withBase } from "@/lib/utils";
import { Check, Copy, Download, RotateCcw, Upload } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

export const STORAGE_KEY = "portfolio-builder:v1";

const presetOptions = PRESET_NAMES.map((p) => ({ value: p, label: PRESET_META[p].label }));
const themeOptions = THEME_NAMES.map((t) => ({ value: t, label: t[0]!.toUpperCase() + t.slice(1) }));
const modeOptions = COLOR_MODES.map((m) => ({ value: m, label: m === "system" ? "Follow the visitor's device" : m[0]!.toUpperCase() + m.slice(1) }));
const socialOptions = SOCIAL_ICONS.map((i) => ({ value: i, label: i }));
const serviceOptions = [{ value: "", label: "No icon" }, ...SERVICE_ICONS.map((i) => ({ value: i, label: i }))] as const;
const SECTION_LABELS: Record<(typeof SECTION_IDS)[number], string> = {
  hero: "Hero (top of the page)",
  about: "About",
  services: "Services",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  testimonials: "Testimonials",
  contact: "Contact",
};

const PATH_HINT = 'Upload the file to the public folder, then write its name with a slash, like "/photo.jpg". A full https:// link also works.';

const sameContent = (a: PortfolioContent, b: PortfolioContent) =>
  JSON.stringify(cleanContent(a)) === JSON.stringify(cleanContent(b));

export function ConfigBuilder() {
  const [state, setState] = useState<BuilderState>(() => stateFromPreset("developer"));
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState("");

  // Restore saved progress after the first render (the server has no localStorage).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setState(coerceState(JSON.parse(saved)));
    } catch {
      /* corrupt or blocked storage: start fresh */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        /* private mode or full storage */
      }
    }, 300);
    return () => clearTimeout(id);
  }, [state, loaded]);

  const source = useMemo(() => generateConfigSource(toConfig(state)), [state]);
  const samples = useMemo(() => findSampleSections(cleanContent(state.content), state.sections), [state]);

  /** Immutable update helper: copy the state, change the copy. */
  const edit = (fn: (draft: BuilderState) => void) =>
    setState((s) => {
      const next = structuredClone(s);
      fn(next);
      return next;
    });
  const c = state.content;
  const setContent = <K extends keyof PortfolioContent>(key: K, value: PortfolioContent[K]) => edit((d) => void (d.content[key] = value));

  const changePreset = (next: PresetName) => {
    if (next === state.preset) return;
    const untouched = sameContent(state.content, coerceContent({}, state.preset));
    if (untouched || window.confirm(`Fill the form with the ${PRESET_META[next].label} sample content? What you typed will be replaced.`)) {
      setState((s) => ({ ...stateFromPreset(next, s.site), sections: s.sections, sectionOrder: s.sectionOrder }));
    } else {
      edit((d) => void (d.preset = next));
    }
  };

  const startOver = () => {
    if (!window.confirm("Clear the form and start again from the sample content?")) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setState(stateFromPreset(state.preset));
    setNotice("Form cleared.");
  };

  return (
    <div className="mx-auto w-full max-w-[76rem] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <header className="mb-8 max-w-2xl space-y-3">
        <h1 className="display text-4xl sm:text-5xl">Config builder</h1>
        <p className="text-pretty text-muted-foreground">
          Fill in the form and this page writes your <code className="rounded bg-muted px-1 py-0.5 text-sm">portfolio.config.ts</code> for you, with every quote and comma in the right place. Nothing is uploaded: it all happens on this page, and your progress is saved in this browser only.
        </p>
        <p>
          <a href="#output" className="text-sm font-medium text-primary underline underline-offset-4 lg:hidden">
            Skip to the finished file ↓
          </a>
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form className="grid min-w-0 content-start gap-3" onSubmit={(e) => e.preventDefault()} aria-label="Portfolio details">
          <Group title="Start: preset and import" defaultOpen>
            <SelectField
              label="Preset"
              value={state.preset}
              options={presetOptions}
              onChange={changePreset}
              hint="The preset fills the form with sample content so you can see the format. Replace it with your own."
            />
            <ImportBox
              onImport={(next) => {
                setState(next);
                setNotice("Imported. Anything missing from your file was filled with the preset's sample content.");
              }}
            />
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={smallButton} onClick={startOver}>
                <RotateCcw className="size-4" aria-hidden="true" /> Start over
              </button>
              <p role="status" className="text-sm text-muted-foreground">
                {notice}
              </p>
            </div>
          </Group>

          <Group title="Look and site settings">
            <SelectField label="Color theme" value={state.site.theme} options={themeOptions} onChange={(v) => edit((d) => void (d.site.theme = v))} />
            <SelectField label="Light or dark mode" value={state.site.colorMode} options={modeOptions} onChange={(v) => edit((d) => void (d.site.colorMode = v))} />
            <CheckField label="Show the light/dark switch" checked={state.site.showModeToggle} onChange={(v) => edit((d) => void (d.site.showModeToggle = v))} />
            <CheckField label="Turn on the blog" hint="Posts live in the content folder." checked={state.site.blog} onChange={(v) => edit((d) => void (d.site.blog = v))} />
            <TextField label="Site address" type="url" placeholder="https://yourname.com" hint="Leave empty to use your Vercel or GitHub Pages address." value={state.site.url} onChange={(v) => edit((d) => void (d.site.url = v))} />
            <TextField label="Language code" placeholder="en" value={state.site.language} onChange={(v) => edit((d) => void (d.site.language = v))} />
            <ListField label="Search keywords" value={state.site.keywords} onChange={(v) => edit((d) => void (d.site.keywords = v))} />
            <TextField label="X/Twitter handle" placeholder="@yourname" value={state.site.twitterHandle} onChange={(v) => edit((d) => void (d.site.twitterHandle = v))} />
            <TextField label="Google Analytics ID" placeholder="G-XXXXXXXXXX" hint="Optional. Leave empty for no analytics." value={state.site.googleAnalyticsId} onChange={(v) => edit((d) => void (d.site.googleAnalyticsId = v))} />
          </Group>

          <Group title="Sections on or off" description="Untick a section to hide it. Empty sections hide on their own.">
            <div className="grid gap-3 sm:grid-cols-2">
              {SECTION_IDS.map((id) => (
                <CheckField key={id} label={SECTION_LABELS[id]} checked={state.sections[id]} onChange={(v) => edit((d) => void (d.sections[id] = v))} />
              ))}
            </div>
          </Group>

          <Group title="Profile">
            <TextField label="Full name" required value={c.profile.name} onChange={(v) => edit((d) => void (d.content.profile.name = v))} />
            <TextField label="Job title" required placeholder="Frontend Developer" value={c.profile.role} onChange={(v) => edit((d) => void (d.content.profile.role = v))} />
            <TextField label="Location" placeholder="Remote" value={c.profile.location} onChange={(v) => edit((d) => void (d.content.profile.location = v))} />
            <TextField label="Photo" type="url" placeholder="/photo.jpg" hint={PATH_HINT} value={c.profile.avatar} onChange={(v) => edit((d) => void (d.content.profile.avatar = v))} />
            <TextField label="Status line" placeholder="Open to new projects" hint="Leave empty to hide the badge." value={c.profile.availability} onChange={(v) => edit((d) => void (d.content.profile.availability = v))} />
            <TextField label="Initials (for the browser tab icon)" placeholder="AE" value={c.profile.initials} onChange={(v) => edit((d) => void (d.content.profile.initials = v))} />
            <TextField
              label="CV or résumé file"
              type="url"
              placeholder="/cv.pdf"
              hint='Upload your PDF to the public folder and write "/cv.pdf". Leave empty for no download button.'
              value={c.profile.cv?.url}
              onChange={(v) => edit((d) => void (d.content.profile.cv = { ...d.content.profile.cv, url: v }))}
            />
            <TextField label="CV button text" placeholder="Download CV" value={c.profile.cv?.label} onChange={(v) => edit((d) => void (d.content.profile.cv = { url: d.content.profile.cv?.url ?? "", label: v }))} />
          </Group>

          <Group title="Hero">
            <TextField label="Headline" required hint="{firstName} and {name} are replaced with your name." value={c.hero.greeting} onChange={(v) => edit((d) => void (d.content.hero.greeting = v))} />
            <TextField label="Intro" required multiline rows={3} value={c.hero.intro} onChange={(v) => edit((d) => void (d.content.hero.intro = v))} />
            <p className="text-sm font-medium">Buttons (up to two)</p>
            <Repeater
              noun="button"
              items={c.hero.buttons ?? []}
              onChange={(v) => edit((d) => void (d.content.hero.buttons = v))}
              create={() => ({ label: "", href: "" })}
              name={(b) => b.label}
              render={(b, set) => (
                <>
                  <TextField label="Text" value={b.label} onChange={(label) => set({ label })} />
                  <TextField label="Link" type="url" placeholder="#projects or https://..." value={b.href} onChange={(href) => set({ href })} />
                </>
              )}
            />
            <TextField
              label="Intro video link (optional)"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              hint="YouTube, Vimeo or an .mp4 in the public folder."
              value={c.hero.video?.url}
              onChange={(url) => edit((d) => void (d.content.hero.video = { title: "", ...d.content.hero.video, url }))}
            />
            <TextField label="Video title" value={c.hero.video?.title} onChange={(title) => edit((d) => void (d.content.hero.video = { url: "", ...d.content.hero.video, title }))} />
          </Group>

          <Group title="About">
            <TextField label="Section heading" placeholder="About" value={c.about.title} onChange={(v) => edit((d) => void (d.content.about.title = v))} />
            <TextField label="About you" required multiline rows={6} hint="Leave an empty line between paragraphs. **bold** and [links](https://example.com) work." value={c.about.body} onChange={(v) => edit((d) => void (d.content.about.body = v))} />
            <TextField label="Second photo (optional)" type="url" placeholder="/workspace.jpg" hint={PATH_HINT} value={c.about.photo?.src} onChange={(src) => edit((d) => void (d.content.about.photo = { alt: "", ...d.content.about.photo, src }))} />
            <TextField label="Photo description (for screen readers)" value={c.about.photo?.alt} onChange={(alt) => edit((d) => void (d.content.about.photo = { src: "", ...d.content.about.photo, alt }))} />
            <p className="text-sm font-medium">Small stats</p>
            <Repeater
              noun="stat"
              items={c.about.highlights ?? []}
              onChange={(v) => edit((d) => void (d.content.about.highlights = v))}
              create={() => ({ value: "", label: "" })}
              name={(h) => h.value}
              render={(h, set) => (
                <div className="grid grid-cols-2 gap-3">
                  <TextField label="Number" placeholder="8+" value={h.value} onChange={(value) => set({ value })} />
                  <TextField label="Label" placeholder="Years experience" value={h.label} onChange={(label) => set({ label })} />
                </div>
              )}
            />
          </Group>

          <Group title="Social links">
            <Repeater
              noun="link"
              items={c.socials}
              onChange={(v) => setContent("socials", v)}
              create={() => ({ icon: "website" as const, url: "" })}
              name={(s) => s.label || s.icon}
              render={(s, set) => (
                <>
                  <SelectField label="Icon" value={s.icon} options={socialOptions} onChange={(icon) => set({ icon })} />
                  <TextField label="Link" type="url" placeholder="https://..." hint='For email use "mailto:you@example.com".' value={s.url} onChange={(url) => set({ url })} />
                  <TextField label="Name" placeholder="GitHub" value={s.label} onChange={(label) => set({ label })} />
                  <CheckField label="Also show at the top of every page" checked={Boolean(s.showInNav)} onChange={(showInNav) => set({ showInNav })} />
                </>
              )}
            />
          </Group>

          <Group title="Experience">
            <ListHeading value={c.experience} onChange={(v) => setContent("experience", v)} />
            <Repeater
              noun="job"
              items={c.experience.items}
              onChange={(items) => edit((d) => void (d.content.experience.items = items))}
              create={() => ({ company: "", role: "", start: "" })}
              name={(x) => x.company}
              render={(x, set) => (
                <>
                  <TextField label="Company" value={x.company} onChange={(company) => set({ company })} />
                  <TextField label="Role" value={x.role} onChange={(role) => set({ role })} />
                  <div className="grid grid-cols-2 gap-3">
                    <TextField label="Start" placeholder="2022" value={x.start} onChange={(start) => set({ start })} />
                    <TextField label="End" placeholder="Empty = Present" value={x.end} onChange={(end) => set({ end })} />
                  </div>
                  <TextField label="Location" value={x.location} onChange={(location) => set({ location })} />
                  <TextField label="Company website" type="url" value={x.href} onChange={(href) => set({ href })} />
                  <TextField label="Logo" type="url" placeholder="/logo.png" value={x.logo} onChange={(logo) => set({ logo })} />
                  <TextField label="Description" multiline rows={3} value={x.description} onChange={(description) => set({ description })} />
                  <ListField label="Bullet points" by="line" value={x.highlights} onChange={(highlights) => set({ highlights })} />
                </>
              )}
            />
          </Group>

          <Group title="Education">
            <ListHeading value={c.education} onChange={(v) => setContent("education", v)} />
            <Repeater
              noun="school"
              items={c.education.items}
              onChange={(items) => edit((d) => void (d.content.education.items = items))}
              create={() => ({ school: "", degree: "" })}
              name={(x) => x.school}
              render={(x, set) => (
                <>
                  <TextField label="School" value={x.school} onChange={(school) => set({ school })} />
                  <TextField label="Degree or course" value={x.degree} onChange={(degree) => set({ degree })} />
                  <div className="grid grid-cols-2 gap-3">
                    <TextField label="Start" value={x.start} onChange={(start) => set({ start })} />
                    <TextField label="End" value={x.end} onChange={(end) => set({ end })} />
                  </div>
                  <TextField label="School website" type="url" value={x.href} onChange={(href) => set({ href })} />
                  <TextField label="Logo" type="url" value={x.logo} onChange={(logo) => set({ logo })} />
                  <TextField label="Description" multiline rows={2} value={x.description} onChange={(description) => set({ description })} />
                </>
              )}
            />
          </Group>

          <Group title="Projects">
            <SelectField
              label="Layout"
              value={c.projects.layout ?? "showcase"}
              options={[
                { value: "showcase", label: "Showcase: big pictures" },
                { value: "list", label: "List: compact rows" },
              ]}
              onChange={(layout) => edit((d) => void (d.content.projects.layout = layout))}
            />
            <ListHeading value={c.projects} onChange={(v) => setContent("projects", { ...c.projects, ...v })} />
            <Repeater
              noun="project"
              items={c.projects.items}
              onChange={(items) => edit((d) => void (d.content.projects.items = items))}
              create={() => ({ title: "", description: "" })}
              name={(x) => x.title}
              render={(x, set) => (
                <>
                  <TextField label="Project name" value={x.title} onChange={(title) => set({ title })} />
                  <TextField label="Description" multiline rows={3} value={x.description} onChange={(description) => set({ description })} />
                  <TextField label="Dates" placeholder="2025" value={x.dates} onChange={(dates) => set({ dates })} />
                  <TextField label="Main link" type="url" placeholder="https://..." value={x.href} onChange={(href) => set({ href })} />
                  <TextField label="Cover image" type="url" placeholder="/project.png" hint={PATH_HINT} value={x.image} onChange={(image) => set({ image })} />
                  <TextField
                    label="Video instead of an image"
                    type="url"
                    placeholder="YouTube, Vimeo or /clip.mp4"
                    value={x.video?.url}
                    onChange={(url) => set({ video: { title: x.title, ...x.video, url } })}
                  />
                  <ListField label="Tags" value={x.tags} onChange={(tags) => set({ tags })} />
                  <p className="text-sm font-medium">Extra links</p>
                  <Repeater
                    noun="extra link"
                    items={x.links ?? []}
                    onChange={(links) => set({ links })}
                    create={() => ({ label: "", href: "" })}
                    name={(l) => l.label}
                    render={(l, setLink) => (
                      <>
                        <TextField label="Text" placeholder="Source" value={l.label} onChange={(label) => setLink({ label })} />
                        <TextField label="Link" type="url" value={l.href} onChange={(href) => setLink({ href })} />
                      </>
                    )}
                  />
                </>
              )}
            />
          </Group>

          <Group title="Skills">
            <TextField label="Section heading" placeholder="Skills" value={c.skills.title} onChange={(v) => edit((d) => void (d.content.skills.title = v))} />
            <Repeater
              noun="skill group"
              items={c.skills.groups}
              onChange={(groups) => edit((d) => void (d.content.skills.groups = groups))}
              create={() => ({ name: "", skills: [] })}
              name={(g) => g.name}
              render={(g, set) => (
                <>
                  <TextField label="Group name" placeholder="Frontend" value={g.name} onChange={(name) => set({ name })} />
                  <ListField label="Skills" placeholder="React, TypeScript" value={g.skills} onChange={(skills) => set({ skills })} />
                </>
              )}
            />
          </Group>

          <Group title="Services">
            <ListHeading value={c.services} onChange={(v) => setContent("services", v)} />
            <Repeater
              noun="service"
              items={c.services.items}
              onChange={(items) => edit((d) => void (d.content.services.items = items))}
              create={() => ({ title: "", description: "" })}
              name={(x) => x.title}
              render={(x, set) => (
                <>
                  <TextField label="Service" value={x.title} onChange={(title) => set({ title })} />
                  <TextField label="Description" multiline rows={2} value={x.description} onChange={(description) => set({ description })} />
                  <SelectField label="Icon" value={x.icon ?? ""} options={serviceOptions} onChange={(icon) => set({ icon: icon || undefined })} />
                  <TextField label="Price note" placeholder="From $500" value={x.price} onChange={(price) => set({ price })} />
                </>
              )}
            />
          </Group>

          <Group title="Certifications">
            <ListHeading value={c.certifications} onChange={(v) => setContent("certifications", v)} />
            <Repeater
              noun="certificate"
              items={c.certifications.items}
              onChange={(items) => edit((d) => void (d.content.certifications.items = items))}
              create={() => ({ name: "", issuer: "" })}
              name={(x) => x.name}
              render={(x, set) => (
                <>
                  <TextField label="Name" value={x.name} onChange={(name) => set({ name })} />
                  <TextField label="Issued by" value={x.issuer} onChange={(issuer) => set({ issuer })} />
                  <TextField label="Date" value={x.date} onChange={(date) => set({ date })} />
                  <TextField label="Link to verify it" type="url" value={x.href} onChange={(href) => set({ href })} />
                  <TextField label="Credential ID" value={x.credentialId} onChange={(credentialId) => set({ credentialId })} />
                </>
              )}
            />
          </Group>

          <Group title="Testimonials" description="Only use quotes people actually gave you.">
            <ListHeading value={c.testimonials} onChange={(v) => setContent("testimonials", v)} />
            <Repeater
              noun="testimonial"
              items={c.testimonials.items}
              onChange={(items) => edit((d) => void (d.content.testimonials.items = items))}
              create={() => ({ quote: "", name: "" })}
              name={(x) => x.name}
              render={(x, set) => (
                <>
                  <TextField label="Quote" multiline rows={3} value={x.quote} onChange={(quote) => set({ quote })} />
                  <TextField label="Name" value={x.name} onChange={(name) => set({ name })} />
                  <TextField label="Role or company" value={x.role} onChange={(role) => set({ role })} />
                  <TextField label="Photo" type="url" value={x.avatar} onChange={(avatar) => set({ avatar })} />
                </>
              )}
            />
          </Group>

          <Group title="Contact">
            <TextField label="Section heading" placeholder="Get in touch" value={c.contact.title} onChange={(v) => edit((d) => void (d.content.contact.title = v))} />
            <TextField label="Message" required multiline rows={3} value={c.contact.message} onChange={(v) => edit((d) => void (d.content.contact.message = v))} />
            <TextField label="Email" type="email" value={c.contact.email} onChange={(v) => edit((d) => void (d.content.contact.email = v))} />
            <TextField label="Phone" type="tel" value={c.contact.phone} onChange={(v) => edit((d) => void (d.content.contact.phone = v))} />
            <TextField
              label="Contact form address (optional)"
              type="url"
              placeholder="https://formspree.io/f/..."
              hint="From a form service such as Formspree. Leave empty for no form."
              value={c.contact.formEndpoint}
              onChange={(v) => edit((d) => void (d.content.contact.formEndpoint = v))}
            />
          </Group>
        </form>

        <Output source={source} samples={samples} />
      </div>
    </div>
  );
}

/** Heading and subtitle fields shared by the list sections. */
function ListHeading<T>({ value, onChange }: { value: ListSection<T>; onChange: (v: ListSection<T>) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <TextField label="Section heading" placeholder="Leave empty for the default" value={value.title} onChange={(title) => onChange({ ...value, title })} />
      <TextField label="Subtitle" value={value.subtitle} onChange={(subtitle) => onChange({ ...value, subtitle })} />
    </div>
  );
}

function ImportBox({ onImport }: { onImport: (state: BuilderState) => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const run = (source: string) => {
    try {
      onImport(coerceState(parseConfigSource(source)));
      setError("");
      setText("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "This doesn't look like a portfolio.config.ts file.");
    }
  };

  return (
    <details className="rounded-lg border bg-background/60">
      <summary className="min-h-11 cursor-pointer px-3 py-2.5 text-sm font-medium">Already have a config? Import it</summary>
      <div className="grid gap-3 border-t p-3">
        <p className="text-sm text-muted-foreground">
          Paste the whole <code>portfolio.config.ts</code> file or pick it from your device. The text is only read, never run.
        </p>
        <label htmlFor={id} className="text-sm font-medium">
          Config file text
        </label>
        <textarea id={id} rows={5} className={cn(inputClass, "font-mono text-xs sm:text-xs")} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={smallButton} onClick={() => run(text)} disabled={!text.trim()}>
            Import pasted text
          </button>
          <label className={cn(smallButton, "cursor-pointer focus-within:ring-2 focus-within:ring-ring")}>
            <Upload className="size-4" aria-hidden="true" /> Choose file
            <input
              type="file"
              accept=".ts,.txt,text/plain"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                if (file.size > 1_000_000) return setError("That file is too large to be a config file.");
                run(await file.text());
              }}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </details>
  );
}

function Output({ source, samples }: { source: string; samples: string[] }) {
  const [status, setStatus] = useState("");
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flash = (msg: string) => {
    setStatus(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 4000);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      flash("Copied. Now paste it into portfolio.config.ts on GitHub.");
    } catch {
      // Older browsers: select the text so the person can copy it by hand.
      const el = areaRef.current;
      el?.focus();
      el?.select();
      const ok = typeof document.execCommand === "function" && document.execCommand("copy");
      flash(ok ? "Copied." : "Couldn't copy automatically. The text is selected: use your phone's Copy option.");
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([source], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.config.ts";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    flash("Downloaded portfolio.config.ts.");
  };

  return (
    <section id="output" aria-labelledby="output-heading" className="grid min-w-0 content-start gap-4 scroll-mt-4 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto">
      <div className="grid gap-3 rounded-xl border bg-card p-4">
        <h2 id="output-heading" className="text-lg font-semibold">
          Your portfolio.config.ts
        </h2>
        {samples.length > 0 && (
          <p className="rounded-lg bg-accent px-3 py-2.5 text-sm text-accent-foreground">
            <strong className="font-semibold">Still has sample content:</strong> {samples.join(", ")}. Replace or remove it before you publish, or switch the section off.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={copy} className={cn(smallButton, "border-transparent bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground")}>
            {status.startsWith("Copied") ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />} Copy
          </button>
          <button type="button" onClick={download} className={smallButton}>
            <Download className="size-4" aria-hidden="true" /> Download file
          </button>
        </div>
        <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
          {status}
        </p>
        <label htmlFor="config-output" className="sr-only">
          Generated portfolio.config.ts
        </label>
        <textarea
          id="config-output"
          ref={areaRef}
          readOnly
          value={source}
          wrap="off"
          spellCheck={false}
          rows={18}
          className={cn(inputClass, "h-[28rem] resize-y overflow-auto whitespace-pre font-mono text-xs leading-relaxed sm:text-xs lg:h-[24rem]")}
        />
      </div>

      <div className="grid gap-2 rounded-xl border border-dashed p-4 text-sm">
        <h2 className="text-base font-semibold">What to do next</h2>
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Tap <strong>Copy</strong> above.</li>
          <li>Open your repo on github.com and tap <code>portfolio.config.ts</code>.</li>
          <li>Tap the <strong>pencil</strong> icon (Edit this file).</li>
          <li>Select all the text in the file and paste, so the new text replaces the old.</li>
          <li>Tap <strong>Commit changes</strong>. Your site rebuilds in a minute or two.</li>
        </ol>
        <p className="text-muted-foreground">
          Photos and your CV: open the <code>public</code> folder in your repo, tap <strong>Add file → Upload files</strong>, then type the file name with a slash in the form, like <code>&quot;/photo.jpg&quot;</code> or <code>&quot;/cv.pdf&quot;</code>.
        </p>
      </div>
    </section>
  );
}
