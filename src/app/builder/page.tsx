import { ConfigBuilder } from "@/components/builder/config-builder";
import { BuilderShell } from "@/components/builder/builder-shell";
import { portfolio } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  path: "/builder",
  title: portfolio.site.demoMode ? "Make a free portfolio website" : "Make your portfolio",
  description: "Pick a template, fill in your details and put your portfolio online for free. Works on a phone.",
  // People should find this on the template's own site. In a copy it's only a tool for the owner.
  robots: portfolio.site.demoMode ? undefined : { index: false, follow: false },
});

/** /builder: a form that writes portfolio.config.ts. Runs fully in the browser. */
export default function BuilderPage() {
  return (
    <BuilderShell isTemplate={portfolio.site.demoMode}>
      <ConfigBuilder />
    </BuilderShell>
  );
}
