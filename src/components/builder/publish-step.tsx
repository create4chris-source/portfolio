"use client";

/* eslint-disable @next/next/no-img-element */
import { inputClass, smallButton, TextField } from "@/components/builder/fields";
import type { Form } from "@/components/builder/form";
import { generateConfigSource } from "@/lib/builder/generate";
import { cleanUser, githubLinks } from "@/lib/builder/github";
import { cleanContent, toConfig } from "@/lib/builder/model";
import { GITHUB_KEY, loadGitHub, loadPlace, PLACE_KEY, save, usedPhotos } from "@/lib/builder/storage";
import { findSampleSections, removeSamples } from "@/lib/config/samples";
import type { ContentKey } from "@/lib/config/types";
import { cn } from "@/lib/utils";
import { Check, Copy, Download, Eraser, ExternalLink } from "lucide-react";
import { useMemo, useRef, useState, type ReactNode } from "react";

const primary = cn(smallButton, "min-h-11 border-transparent bg-primary px-4 text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground");
const NAMES: Partial<Record<ContentKey, string>> = { profile: "your name, photo or CV", hero: "your headline and intro", about: "your story", contact: "your email", socials: "your links" };

function saveFile(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Step 5: check for leftovers, then a guided walk through GitHub. */
export function PublishStep({ form }: { form: Form }) {
  const { state, edit, photos } = form;
  const source = useMemo(() => generateConfigSource(toConfig(state)), [state]);
  const samples = useMemo(() => findSampleSections(cleanContent(state.content), state.sections), [state]);
  // A made-up name can't be removed, only replaced.
  const canRemove = useMemo(() => JSON.stringify(cleanContent(removeSamples(state.content))) !== JSON.stringify(cleanContent(state.content)), [state.content]);
  const files = useMemo(() => usedPhotos(cleanContent(state.content), photos), [state.content, photos]);
  const tips = missing(state);
  const cv = state.content.profile.cv?.url?.trim();
  const hasCv = Boolean(cv?.startsWith("/")) && cv !== "/cv-example.pdf";
  const [done, setDone] = useState(() => loadPlace().done);
  const ticks: Ticks = {
    done,
    toggle: (id) => {
      const next = done.includes(id) ? done.filter((d) => d !== id) : [...done, id];
      setDone(next);
      save(PLACE_KEY, JSON.stringify({ ...loadPlace(), done: next }));
    },
  };
  const [target, setTarget] = useState(loadGitHub);
  const [status, setStatus] = useState("");
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const links = githubLinks(target);

  const changeTarget = (patch: Partial<typeof target>) => {
    const next = { ...target, ...patch };
    setTarget(next);
    save(GITHUB_KEY, JSON.stringify(next));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setStatus("Copied. Now tap “Open my file”.");
    } catch {
      // Older browsers: select the text so the person can copy it by hand.
      const box = areaRef.current?.closest("details");
      if (box) box.open = true;
      areaRef.current?.focus();
      areaRef.current?.select();
      setStatus(document.execCommand?.("copy") ? "Copied. Now tap “Open my file”." : "Couldn't copy by itself. The text is selected: use your phone's Copy option.");
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([source], { type: "text/plain;charset=utf-8" }));
    saveFile(url, "portfolio.config.ts");
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Saved portfolio.config.ts.");
  };

  return (
    <div className="grid gap-10">
      {samples.length > 0 && (
        <section aria-labelledby="leftovers" className="grid gap-3 rounded-lg bg-accent p-5 text-accent-foreground">
          <h3 id="leftovers" className="text-lg font-semibold">
            Some made-up content is left
          </h3>
          <p>Still sample text: {samples.map((s) => NAMES[s] ?? s).join(", ")}.</p>
          {canRemove ? (
            <>
              <button type="button" className={cn(smallButton, "justify-self-start text-foreground")} onClick={() => edit((d) => void (d.content = removeSamples(d.content)))}>
                <Eraser className="size-4" aria-hidden="true" /> Remove all sample content
              </button>
              <p className="text-sm">This keeps what you typed. Sections left empty don&apos;t show on your site.</p>
            </>
          ) : (
            <button type="button" className={cn(smallButton, "justify-self-start text-foreground")} onClick={() => form.goTo(1)}>
              Type your own
            </button>
          )}
        </section>
      )}

      {tips.length > 0 && (
        <section aria-labelledby="tips" className="grid gap-3 rounded-lg border p-5">
          <h3 id="tips" className="text-lg font-semibold">
            Before you publish
          </h3>
          <p className="text-muted-foreground">Your site works without these, but they make it stronger.</p>
          <ul className="divide-y">
            {tips.map((tip) => (
              <li key={tip.text} className="flex items-center justify-between gap-4 py-2.5">
                <span>{tip.text}</span>
                <button type="button" className={cn(smallButton, "flex-none")} onClick={() => form.goTo(tip.step)} aria-label={`Fix: ${tip.text}`}>
                  Fix
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ol className="grid gap-10">
        <Step id="account" title="Get a free GitHub account" {...ticks}>
          <p>GitHub is the website that keeps your site online. If you have an account, just type your username.</p>
          <Out href="https://github.com/signup">Sign up at github.com</Out>
          <TextField label="Your GitHub username" placeholder="janedoe" value={target.user} onChange={(user) => changeTarget({ user })} hint="The buttons below need it." />
          {target.user.trim() && !links && (
            <p role="alert" className="text-sm text-destructive">
              “{cleanUser(target.user) || target.user}” can&apos;t be a GitHub username. They only have letters, numbers and single dashes.
            </p>
          )}
        </Step>

        <Step id="copy" title="Make your copy" {...ticks}>
          <Todo>
            <li>Tap the button. GitHub opens with everything filled in.</li>
            <li>
              Check that <strong>Public</strong> is chosen. A private copy can&apos;t go online for free.
            </li>
            <li>
              Tap the green <strong>Create repository</strong> button at the bottom.
            </li>
          </Todo>
          <Out href={links?.copy}>Make my copy</Out>
          <details className="text-sm">
            <summary className="w-fit cursor-pointer py-1 text-muted-foreground underline underline-offset-4">Already have a copy, or want another name?</summary>
            <div className="pt-2">
              <TextField label="Name of your copy" placeholder={links?.repo ?? "username.github.io"} value={target.repo} onChange={(repo) => changeTarget({ repo })} hint="Leave empty for the shortest web address." />
            </div>
          </details>
        </Step>

        <Step id="pages" title="Switch the website on" {...ticks}>
          <Todo>
            <li>
              Under <strong>Source</strong>, tap <strong>Deploy from a branch</strong>.
            </li>
            <li>
              Choose <strong>GitHub Actions</strong> instead. That&apos;s all; there is no save button.
            </li>
          </Todo>
          <Out href={links?.pages}>Open the website settings</Out>
        </Step>

        {(files.length > 0 || hasCv) && (
          <Step id="upload" title={files.length > 0 ? "Send your pictures" : "Send your CV"} {...ticks}>
            {files.length > 0 && (
              <>
                <p>First save each picture to your phone or computer:</p>
                <ul className="grid gap-2">
                  {files.map(([path, data]) => (
                    <li key={path} className="flex items-center gap-3">
                      <img src={data} alt="" className="size-12 flex-none rounded-md border object-cover" />
                      <span className="min-w-0 flex-1 truncate font-mono text-sm">{path.slice(1)}</span>
                      <button type="button" className={smallButton} onClick={() => saveFile(data, path.slice(1))} aria-label={`Save ${path.slice(1)}`}>
                        <Download className="size-4" aria-hidden="true" /> Save
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <Todo>
              <li>
                Open the upload page and tap <strong>choose your files</strong>.
              </li>
              <li>
                Pick {files.length > 0 && "the pictures you just saved"}
                {files.length > 0 && hasCv && ", and "}
                {hasCv && (
                  <>
                    your CV. Its name has to be <code>{fileName(cv!)}</code>
                  </>
                )}
                . Don&apos;t rename them.
              </li>
              <li>
                Wait until they show in the list, then tap <strong>Commit changes</strong>. &ldquo;Commit&rdquo; is GitHub&apos;s word for save.
              </li>
            </Todo>
            <Out href={links?.upload}>Open the upload page</Out>
          </Step>
        )}

        <Step id="paste" title="Put your details in" {...ticks}>
          <Todo>
            <li>
              Tap <strong>Copy my details</strong>, then <strong>Open my file</strong>.
            </li>
            <li>
              Select all the text there. On a phone, hold your finger on the text and tap <strong>Select all</strong>. On a computer, click the text and press Ctrl+A (Cmd+A on a Mac).
            </li>
            <li>
              Tap <strong>Paste</strong>. Your text replaces the old text.
            </li>
            <li>
              Tap <strong>Commit changes</strong> at the top, then <strong>Commit changes</strong> again in the box that opens.
            </li>
          </Todo>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copy} className={primary}>
              {status.startsWith("Copied") ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />} Copy my details
            </button>
            <Out href={links?.edit}>Open my file</Out>
          </div>
          <p role="status" className="min-h-5 text-sm text-muted-foreground">
            {status}
          </p>
          <details className="rounded-lg border">
            <summary className="min-h-11 cursor-pointer px-4 py-2.5 text-sm font-medium">See or download the file</summary>
            <div className="grid gap-3 border-t p-4">
              <button type="button" onClick={download} className={cn(smallButton, "justify-self-start")}>
                <Download className="size-4" aria-hidden="true" /> Download file
              </button>
              <label htmlFor="config-output" className="text-sm font-medium">
                Generated portfolio.config.ts
              </label>
              <textarea id="config-output" ref={areaRef} readOnly value={source} wrap="off" spellCheck={false} rows={14} className={cn(inputClass, "overflow-auto whitespace-pre font-mono text-xs leading-relaxed sm:text-xs")} />
            </div>
          </details>
        </Step>

        <Step id="open" title="See your site" {...ticks}>
          <p>Wait about three minutes. Then open your address, and share it with anyone:</p>
          <Out href={links?.site}>{links ? links.site.replace(/^https:\/\//, "").replace(/\/$/, "") : "Your site"}</Out>
        </Step>
      </ol>

      <section className="grid gap-4 border-t pt-6">
        <h3 className="text-xl font-semibold tracking-tight">If you get stuck</h3>
        <Help q="A button opens the GitHub app">Hold your finger on the button and choose to open it in a new tab. The app can&apos;t do these steps.</Help>
        <Help q="GitHub says 404, or “page not found”">Check that you&apos;re signed in to GitHub, that your username above is right, and that you did step 2.</Help>
        <Help q="My site doesn't open">
          Wait five minutes and check that <strong>Source</strong> says <strong>GitHub Actions</strong> (step 3). Then{" "}
          {links ? (
            <a href={links.progress} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">
              look at the progress page
            </a>
          ) : (
            "look at the Actions page of your copy"
          )}
          . A yellow dot means it&apos;s still working, and a green tick means it&apos;s ready. If you switched the website on last, do step {files.length > 0 || hasCv ? 5 : 4} again.
        </Help>
        <Help q="There's a red cross on the progress page">Part of the text went missing. Do step {files.length > 0 || hasCv ? 5 : 4} again, and make sure all the old text is selected before you paste.</Help>
        <Help q="I picked a new template and now there's a red cross">
          Your copy is older than that template. On GitHub, open your copy, tap <strong>Actions</strong>, then <strong>Update template</strong>, then <strong>Run workflow</strong>. Your details and pictures stay.
        </Help>
        <Help q="I want to change something later">Come back to this page on the same device, make your change, and do step {files.length > 0 || hasCv ? 5 : 4} again. New pictures need sending first.</Help>
      </section>
    </div>
  );
}

const fileName = (path: string) => {
  try {
    return decodeURIComponent(path.slice(1));
  } catch {
    return path.slice(1);
  }
};

/** What visitors would miss, most important first. Each one links to the step that fixes it. */
function missing({ content: c, preset, sections }: Form["state"]): { text: string; step: number }[] {
  const pictures = c.projects.items.filter((x) => x.image || x.video?.poster).length;
  return [
    !c.projects.items.some((x) => x.title.trim()) && sections.projects && { text: "Add a project. It's what most visitors look for.", step: 2 },
    !c.contact.email?.trim() && !c.contact.phone?.trim() && !c.contact.formEndpoint?.trim() && { text: "Add an email, so people can reach you.", step: 1 },
    !c.profile.avatar && { text: "Add a photo of yourself.", step: 1 },
    preset === "studio" && pictures > 0 && pictures < 3 && { text: "Studio looks best with at least three project pictures.", step: 2 },
    preset === "studio" && !pictures && { text: "Studio needs project pictures for its opening screen.", step: 2 },
    preset === "kinetic" && c.profile.name.trim().split(/\s+/).length > 3 && { text: "Kinetic looks best with a name of one to three words.", step: 1 },
    !c.services.items.length && !c.skills.groups.some((g) => g.skills.length) && { text: "Say what people can hire you for, under Services or Skills.", step: 3 },
  ].filter((x): x is { text: string; step: number } => Boolean(x));
}

interface Ticks {
  done: string[];
  toggle: (id: string) => void;
}

/** The numbers come from CSS, so a skipped step never leaves a gap. */
function Step({ id, title, children, done, toggle }: { id: string; title: string; children: ReactNode } & Ticks) {
  const ticked = done.includes(id);
  return (
    <li className="step grid gap-3">
      <h3 className={cn("step-title flex items-baseline gap-3 text-xl font-semibold tracking-tight sm:text-2xl", ticked && "text-muted-foreground")}>{title}</h3>
      <div className="grid min-w-0 gap-3 leading-relaxed">{children}</div>
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 font-medium">
        <input type="checkbox" checked={ticked} onChange={() => toggle(id)} aria-label={`Done: ${title}`} className="size-5 accent-[var(--primary)]" />
        Done
      </label>
    </li>
  );
}

const Todo = ({ children }: { children: ReactNode }) => <ul className="grid list-disc gap-2 pl-5 marker:text-primary">{children}</ul>;

const Help = ({ q, children }: { q: string; children: ReactNode }) => (
  <details className="border-b pb-3">
    <summary className="min-h-10 cursor-pointer py-2 font-medium">{q}</summary>
    <p className="max-w-prose pb-2 leading-relaxed text-muted-foreground">{children}</p>
  </details>
);

/** A button that opens GitHub in a new tab. Until the username is filled in, it says so. */
function Out({ href, children }: { href?: string; children: ReactNode }) {
  if (!href) {
    return (
      <span className={cn(smallButton, "min-h-11 w-fit border-dashed px-4 text-muted-foreground hover:bg-background hover:text-muted-foreground")}>
        {children} (type your username first)
      </span>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(primary, "w-fit max-w-full")}>
      <span className="truncate">{children}</span> <ExternalLink className="size-4 flex-none" aria-hidden="true" />
    </a>
  );
}
