"use client";

/* eslint-disable @next/next/no-img-element */
import { inputClass, smallButton, TextField } from "@/components/builder/fields";
import type { Form } from "@/components/builder/form";
import { generateConfigSource } from "@/lib/builder/generate";
import { cleanUser, githubLinks } from "@/lib/builder/github";
import { cleanContent, toConfig } from "@/lib/builder/model";
import { GITHUB_KEY, loadGitHub, save, usedPhotos } from "@/lib/builder/storage";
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
  const files = useMemo(() => usedPhotos(cleanContent(state.content), photos), [state.content, photos]);
  const cv = state.content.profile.cv?.url?.trim();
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
      setStatus("Copied. Now open your file and paste.");
    } catch {
      // Older browsers: select the text so the person can copy it by hand.
      const box = areaRef.current?.closest("details");
      if (box) box.open = true;
      areaRef.current?.focus();
      areaRef.current?.select();
      setStatus(document.execCommand?.("copy") ? "Copied. Now open your file and paste." : "Couldn't copy by itself. The text is selected: use your phone's Copy option.");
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
          <button type="button" className={cn(smallButton, "justify-self-start text-foreground")} onClick={() => edit((d) => void (d.content = removeSamples(d.content)))}>
            <Eraser className="size-4" aria-hidden="true" /> Remove all sample content
          </button>
          <p className="text-sm">This keeps what you typed. Sections left empty don&apos;t show on your site.</p>
        </section>
      )}

      <ol className="grid gap-10">
        <Step n={1} title="Make a free GitHub account">
          <p>GitHub stores your site and puts it online for free. Skip this if you have an account.</p>
          <Out href="https://github.com/signup">Sign up at github.com</Out>
          <TextField label="Your GitHub username" placeholder="janedoe" value={target.user} onChange={(user) => changeTarget({ user })} hint="The links below need it. It stays in this browser." />
          {target.user.trim() && !links && (
            <p role="alert" className="text-sm text-destructive">
              “{cleanUser(target.user) || target.user}” can&apos;t be a GitHub username. They only have letters, numbers and single dashes.
            </p>
          )}
        </Step>

        <Step n={2} title="Make your own copy of the template">
          <p>
            Everything is filled in for you. Check that it says <strong>Public</strong>, then tap <strong>Create repository</strong>.
          </p>
          <Out href={links?.copy}>Create my copy</Out>
          <details className="text-sm">
            <summary className="w-fit cursor-pointer py-1 text-muted-foreground underline underline-offset-4">Already have a copy, or want another name?</summary>
            <div className="pt-2">
              <TextField label="Repository name" placeholder={links?.repo ?? "username.github.io"} value={target.repo} onChange={(repo) => changeTarget({ repo })} hint="Leave empty for the shortest web address." />
            </div>
          </details>
        </Step>

        <Step n={3} title="Turn on the website">
          <p>
            Under <strong>Build and deployment</strong>, set <strong>Source</strong> to <strong>GitHub Actions</strong>. It saves by itself.
          </p>
          <Out href={links?.pages}>Open the Pages settings</Out>
        </Step>

        {(files.length > 0 || (cv?.startsWith("/") && cv !== "/cv-example.pdf")) && (
          <Step n={4} title={files.length > 0 ? "Upload your pictures" : "Upload your CV"}>
            {files.length > 0 && (
              <>
                <p>Save each picture to your device. Keep the file names as they are.</p>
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
            <p>
              Open the upload page, tap <strong>choose your files</strong>, pick {files.length > 0 ? "the saved pictures" : "your CV"}
              {files.length > 0 && cv?.startsWith("/") && cv !== "/cv-example.pdf" && <> and your CV</>}, then tap <strong>Commit changes</strong>.
              {cv?.startsWith("/") && cv !== "/cv-example.pdf" && (
                <>
                  {" "}The CV has to be named <code>{cv.slice(1)}</code>.
                </>
              )}
            </p>
            <Out href={links?.upload}>Open the upload page</Out>
          </Step>
        )}

        <Step n={files.length > 0 || (cv?.startsWith("/") && cv !== "/cv-example.pdf") ? 5 : 4} title="Paste in your details">
          <p>Copy your details, open your file, select everything in it, and paste over it. Then tap the green Commit changes button.</p>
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

        <Step n={files.length > 0 || (cv?.startsWith("/") && cv !== "/cv-example.pdf") ? 6 : 5} title="Open your site">
          <p>Give it about three minutes the first time. This is your address to share:</p>
          <Out href={links?.site}>{links ? links.site.replace(/^https:\/\//, "").replace(/\/$/, "") : "Your site"}</Out>
          {links && (
            <p className="text-sm text-muted-foreground">
              Not there yet? The{" "}
              <a href={links.progress} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                progress page
              </a>{" "}
              shows a yellow dot while it works and a green tick when it&apos;s done.
            </p>
          )}
        </Step>
      </ol>

      <section className="grid gap-2 border-t pt-6 text-sm text-muted-foreground">
        <h3 className="text-base font-semibold text-foreground">Good to know</h3>
        <p>If a link opens the GitHub app instead of your browser, hold the link down and choose to open it in a new tab. The app can&apos;t do these steps.</p>
        <p>To change something later, come back here on the same device, edit, and repeat the paste step. On another device, start with “Continue from a file you already have” in step 1.</p>
      </section>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="grid gap-x-4 gap-y-3 sm:grid-cols-[2.25rem_minmax(0,1fr)]">
      <h3 className="flex items-baseline gap-3 text-xl font-semibold tracking-tight sm:contents">
        <span className="text-primary">{n}.</span>
        <span>{title}</span>
      </h3>
      <div className="grid min-w-0 gap-3 leading-relaxed sm:col-start-2">{children}</div>
    </li>
  );
}

/** A button that opens GitHub in a new tab. Until the username is filled in, it says so. */
function Out({ href, children }: { href?: string; children: ReactNode }) {
  if (!href) {
    return (
      <span className={cn(smallButton, "min-h-11 w-fit border-dashed px-4 text-muted-foreground hover:bg-background hover:text-muted-foreground")}>
        {children} (add your username in step 1)
      </span>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(primary, "w-fit max-w-full")}>
      <span className="truncate">{children}</span> <ExternalLink className="size-4 flex-none" aria-hidden="true" />
    </a>
  );
}
