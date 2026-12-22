"use client";

import { smallButton } from "@/components/builder/fields";
import type { Form } from "@/components/builder/form";
import { ImportBox } from "@/components/builder/import-box";
import { PublishStep } from "@/components/builder/publish-step";
import { MoreStep, WorkStep, YouStep } from "@/components/builder/steps";
import { TemplateStep } from "@/components/builder/template-step";
import { cleanContent, coerceContent, stateFromPreset, type BuilderState } from "@/lib/builder/model";
import { clearSaved, loadPhotos, loadPlace, loadState, PHOTOS_KEY, PLACE_KEY, save, STORAGE_KEY, type Photos } from "@/lib/builder/storage";
import { PRESET_NAMES, type PresetName } from "@/lib/config/types";
import { cn, withBase } from "@/lib/utils";
import { PRESET_META, PRESETS } from "@/presets";
import { ArrowLeft, ArrowRight, Eye, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const STEPS = [
  { name: "Template", title: "Pick a template", text: "It comes filled with made-up content, so you can see how it looks. You can change your mind at any time without losing what you typed." },
  { name: "You", title: "Tell people who you are", text: "Replace the made-up details with yours." },
  { name: "Work", title: "Show your work", text: "Two or three good projects are plenty. The first one gets the most room." },
  { name: "More", title: "Add more, if you want", text: "All of this is optional. Open what you need and skip the rest." },
  { name: "Publish", title: "Put it online", text: "Do these in order. Each button opens the right page on GitHub, then you come back here. It's free and takes about ten minutes." },
];

const PREVIEW = "/builder/preview/";

const untouched = (s: BuilderState) => JSON.stringify(cleanContent(s.content)) === JSON.stringify(cleanContent(coerceContent({}, s.preset)));

/** How many jobs, projects, links and so on there are. Fewer than before means something was removed. */
const countEntries = ({ content: c }: BuilderState) =>
  [c.services.items, c.experience.items, c.education.items, c.projects.items, c.certifications.items, c.testimonials.items, c.skills.groups, c.socials, c.about.highlights ?? []].reduce((n, list) => n + list.length, 0);

/** Switch template. Once someone has typed something, only the look changes. */
function withTemplate(s: BuilderState, name: PresetName): BuilderState {
  // Each template suggests a color, but one the person picked stays.
  const suggested = s.site.theme === PRESET_META[s.preset].theme;
  const site = suggested ? { ...s.site, theme: PRESET_META[name].theme } : s.site;
  if (untouched(s)) return { ...stateFromPreset(name, site), sections: s.sections, ...(s.sectionOrder && { sectionOrder: s.sectionOrder }) };
  const next = structuredClone({ ...s, preset: name, site });
  next.content.projects.layout = PRESETS[name].projects.layout;
  return next;
}

export function ConfigBuilder() {
  const [state, setState] = useState<BuilderState>(() => stateFromPreset("developer"));
  const [photos, setPhotos] = useState<Photos>({});
  const [loaded, setLoaded] = useState(false);
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState("");
  const [undo, setUndo] = useState<BuilderState | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [previewing, setPreviewing] = useState(false);

  // Restore saved progress after the first render (the server has no localStorage).
  useEffect(() => {
    let start = loadState() ?? stateFromPreset("developer");
    // "Use this template" links end in ?template=designer
    const slug = new URLSearchParams(location.search).get("template");
    const wanted = PRESET_NAMES.find((n) => PRESET_META[n].slug === slug);
    if (wanted && wanted !== start.preset) start = withTemplate(start, wanted);
    if (slug) history.replaceState(null, "", location.pathname);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(start);
    setPhotos(loadPhotos());
    // Phones often reload a page after a visit to another tab. Come back to the same step.
    if (!slug) setStep(Math.min(Math.max(loadPlace().step, 0), STEPS.length - 1));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const id = setTimeout(() => save(STORAGE_KEY, JSON.stringify(state)), 250);
    return () => clearTimeout(id);
  }, [state, loaded]);

  // The newest state, so two quick edits in a row build on each other.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);

  const replace = (next: BuilderState, undoable?: boolean) => {
    setUndo(undoable ? latest.current : null);
    latest.current = next;
    setState(next);
  };
  const edit: Form["edit"] = (change) => {
    const next = structuredClone(latest.current);
    change(next);
    replace(next, countEntries(next) < countEntries(latest.current));
  };

  const form: Form = {
    goTo: (to) => go(to),
    state,
    edit,
    setContent: (key, value) => edit((d) => void (d.content[key] = value)),
    photos,
    addPhoto: (path, data) => {
      const next = { ...photos, [path]: data };
      setPhotos(next);
      if (!save(PHOTOS_KEY, JSON.stringify(next))) {
        setNotice("This browser has no room to remember your pictures. Finish and save them before you close this page.");
      }
    },
  };

  const go = (to: number) => {
    setUndo(null);
    setStep(to);
    save(PLACE_KEY, JSON.stringify({ ...loadPlace(), step: to }));
    setNotice("");
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      headingRef.current?.focus({ preventScroll: true });
    });
  };

  const openPreview = () => {
    save(STORAGE_KEY, JSON.stringify(state)); // don't wait for the timer
    setPreviewing(true);
    dialogRef.current?.showModal();
  };

  const startOver = () => {
    if (!window.confirm("Clear everything you typed and start again?")) return;
    clearSaved();
    setPhotos({});
    replace(stateFromPreset(state.preset, { ...stateFromPreset(state.preset).site, theme: PRESET_META[state.preset].theme }), true);
    setNotice("Everything is back to the samples.");
  };

  const current = STEPS[step]!;
  return (
    <div>
      <div className="wrap grid gap-x-14 pb-16 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="min-w-0">
        <nav aria-label="Steps">
          <ol className="grid grid-cols-5 gap-1.5">
            {STEPS.map((s, i) => (
              <li key={s.name}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={cn(
                    "min-h-11 w-full cursor-pointer border-t-4 pt-1.5 text-left text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm",
                    i <= step ? "border-primary" : "border-border",
                    i === step ? "font-semibold" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s.name}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <h2 ref={headingRef} tabIndex={-1} className="display mt-10 text-4xl outline-none sm:text-5xl">
          {current.title}
        </h2>
        <p className="mb-8 mt-4 max-w-prose text-pretty text-lg text-muted-foreground">{current.text}</p>

        <form aria-label={current.title} onSubmit={(e) => e.preventDefault()}>
          {step === 0 && (
            <>
              <TemplateStep form={form} onPick={(name) => replace(withTemplate(latest.current, name))} />
              <div className="mt-12 grid gap-3">
                <ImportBox
                  onImport={(next) => {
                    replace(next, true);
                    setNotice("Loaded your file. Sections it didn't have were filled with samples.");
                  }}
                />
                <button type="button" className={cn(smallButton, "justify-self-start")} onClick={startOver}>
                  <RotateCcw className="size-4" aria-hidden="true" /> Start over
                </button>
              </div>
            </>
          )}
          {step === 1 && <YouStep form={form} />}
          {step === 2 && <WorkStep form={form} />}
          {step === 3 && <MoreStep form={form} />}
          {step === 4 && loaded && <PublishStep form={form} />}
        </form>
        <p role="status" className="mt-6 text-sm">
          {notice}
        </p>
        <p className="mt-6 text-sm text-muted-foreground">What you type stays in this browser. Nothing is sent anywhere until you put it on GitHub yourself.</p>
      </div>

      {/* Lazy + hidden on phones, so phones only load the preview when they ask for it. */}
      <aside aria-label="Preview" className="hidden lg:block">
        <div className="sticky top-24">
          {loaded && <iframe src={withBase(PREVIEW)} title="Preview of your portfolio" loading="lazy" className="h-[calc(100dvh-14.5rem)] max-h-[46rem] w-full rounded-xl border bg-background" />}
          <p className="mt-2 text-center text-sm text-muted-foreground">Your site on a phone. It updates as you type.</p>
        </div>
      </aside>
      </div>

      <div className="sticky bottom-0 z-30 border-t bg-background pb-[env(safe-area-inset-bottom)]">
        <div role="status">
          {undo && (
            <div className="bg-foreground text-background">
              <p className="wrap flex min-h-12 items-center justify-between gap-4 text-sm">
                Removed.
                <button type="button" className="min-h-11 cursor-pointer px-2 font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-background" onClick={() => replace(undo)}>
                  Undo
                </button>
              </p>
            </div>
          )}
        </div>
        <div className="wrap flex items-center gap-2 py-3">
          <button type="button" className={cn(smallButton, "min-h-11", step === 0 && "invisible")} onClick={() => go(step - 1)}>
            <ArrowLeft className="size-4" aria-hidden="true" /> Back
          </button>
          <button type="button" className={cn(smallButton, "min-h-11 mx-auto")} onClick={openPreview}>
            <Eye className="size-4" aria-hidden="true" /> Preview
          </button>
          <button
            type="button"
            className={cn(smallButton, "min-h-11 border-transparent bg-primary px-5 text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground", step === STEPS.length - 1 && "invisible")}
            onClick={() => go(step + 1)}
          >
            Next <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog ref={dialogRef} onClose={() => setPreviewing(false)} aria-label="Preview" className="m-0 h-dvh max-h-none w-full max-w-none bg-background text-foreground">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b px-4 py-2">
            <p className="font-semibold">Preview</p>
            <button type="button" className={cn(smallButton, "min-h-11")} onClick={() => dialogRef.current?.close()}>
              <X className="size-4" aria-hidden="true" /> Close
            </button>
          </div>
          {previewing && <iframe src={withBase(PREVIEW)} title="Full preview of your portfolio" className="w-full flex-1 border-0" />}
        </div>
      </dialog>
    </div>
  );
}
