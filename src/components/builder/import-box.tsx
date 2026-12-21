"use client";

import { inputClass, smallButton } from "@/components/builder/fields";
import { coerceState, type BuilderState } from "@/lib/builder/model";
import { parseConfigSource } from "@/lib/builder/parse";
import { cn } from "@/lib/utils";
import { Upload } from "lucide-react";
import { useId, useState } from "react";

export function ImportBox({ onImport }: { onImport: (state: BuilderState) => void }) {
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
      <summary className="min-h-11 cursor-pointer px-3 py-2.5 text-sm font-medium">Continue from a file you already have</summary>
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
