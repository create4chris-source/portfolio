import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import type { ResolvedPortfolio } from "@/lib/config";
import type { ReactNode } from "react";

/** Page frame: skip link, decorative header, content column, footer and dock. */
export function PageShell({ p, children, homeHref }: { p: ResolvedPortfolio; children: ReactNode; homeHref?: string }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="dot-grid pointer-events-none absolute inset-x-0 top-0 -z-0 h-40" aria-hidden="true" />
      <main id="main" className="relative z-10 mx-auto w-full max-w-2xl px-5 pb-32 pt-12 sm:px-6 sm:pt-20">
        {children}
        <Footer p={p} />
      </main>
      <Navbar p={p} homeHref={homeHref} />
    </>
  );
}
