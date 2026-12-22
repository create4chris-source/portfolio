import { ModeToggle } from "@/components/mode-toggle";
import { withBase } from "@/lib/utils";
import type { ReactNode } from "react";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-field-foreground";

/** The form's own frame, so nobody mistakes it for the portfolio they're making. */
export function BuilderShell({ children, isTemplate }: { children: ReactNode; isTemplate: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground">
        Skip to the form
      </a>
      <header className="field sticky top-0 z-40">
        <div className="wrap flex h-16 items-center gap-3">
          <h1 className="mr-auto whitespace-nowrap font-semibold">Make your portfolio</h1>
          <a href={withBase("/")} className={`rounded-sm py-2.5 text-sm font-medium underline underline-offset-4 hover:decoration-2 ${focus}`}>
            {isTemplate ? "Examples" : "My site"}
          </a>
          <ModeToggle className={`-mr-2 flex size-11 cursor-pointer items-center justify-center rounded-md hover:bg-field-foreground/15 ${focus}`} />
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
    </div>
  );
}
