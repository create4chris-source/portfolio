"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Copies text, for visitors whose phone or browser has no mail app set up. */
export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  };
  const Icon = state === "copied" ? Check : Copy;
  return (
    <button type="button" onClick={copy} className={className}>
      <Icon className="size-4" aria-hidden="true" />
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : label}</span>
    </button>
  );
}
