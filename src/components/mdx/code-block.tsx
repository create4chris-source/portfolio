"use client";

import { cn } from "@/lib/utils";
import { Check, Copy } from "lucide-react";
import { isValidElement, useRef, useState, type ComponentProps } from "react";

/**
 * A code block from a blog post. The colors are added at build time
 * (src/lib/rehype-shiki.ts); this only adds the file name bar and a copy button.
 */
export function CodeBlock({ children, className, ...props }: ComponentProps<"pre">) {
  const [copied, setCopied] = useState(false);
  const preRef = useRef<HTMLPreElement>(null);
  const title = isValidElement<{ "data-title"?: string }>(children) ? children.props["data-title"] : undefined;

  const copy = async () => {
    // Copy only the code, never the file name bar.
    const code = preRef.current?.querySelector("code")?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the visitor can still select the text */
    }
  };

  return (
    <div className="not-prose group relative my-6 overflow-hidden rounded-xl border border-border text-sm">
      {title && <div className="border-b border-border bg-muted/50 px-4 py-2.5 font-mono text-xs font-medium text-foreground">{title}</div>}
      {/* Focusable so long lines can be scrolled with the arrow keys. */}
      <pre ref={preRef} {...props} tabIndex={0} className={cn("focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring m-0 overflow-x-auto p-4 leading-relaxed", className)}>
        {children}
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy code"}
        className={cn(
          "absolute right-2 flex size-9 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-opacity hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:opacity-0 lg:group-hover:opacity-100",
          title ? "top-11" : "top-2",
        )}
      >
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      </button>
      <span role="status" className="sr-only">
        {copied ? "Code copied" : ""}
      </span>
    </div>
  );
}
