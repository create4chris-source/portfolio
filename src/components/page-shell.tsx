import { DemoBar } from "@/components/demo-bar";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import type { ResolvedPortfolio } from "@/lib/config";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/** Page frame: skip link, top bar, content and footer. `narrow` is for pages you read. */
export function PageShell({ p, children, homeHref, narrow, demoBar = p.site.showPresetSwitcher }: { p: ResolvedPortfolio; children: ReactNode; homeHref?: string; narrow?: boolean; demoBar?: boolean }) {
  return (
    // --above: height of anything over the top bar, so full-screen openings still fit the first screen
    <div className="flex min-h-dvh flex-col" style={{ "--above": demoBar ? "3.5rem" : "0px" } as React.CSSProperties}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground"
      >
        Skip to content
      </a>
      {demoBar && <DemoBar current={p.preset} />}
      <Navbar p={p} homeHref={homeHref} />
      <main id="main" className={cn("flex-1", narrow && "mx-auto w-full max-w-3xl px-5 pb-24 pt-12 sm:px-8 sm:pt-20")}>
        {children}
      </main>
      <Footer p={p} />
    </div>
  );
}
