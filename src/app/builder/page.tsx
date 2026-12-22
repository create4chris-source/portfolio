import { ConfigBuilder } from "@/components/builder/config-builder";
import { BuilderShell } from "@/components/builder/builder-shell";
import { portfolio } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

const { demoMode } = portfolio.site;
const title = "Make a free portfolio website";
const page = pageMetadata({
  path: "/builder",
  title: "Make your portfolio",
  description: "Pick a template, fill in your details and put your portfolio online for free. Works on a phone.",
  // People should find this on the template's own site. In a copy it's only a tool for the owner.
  robots: demoMode ? undefined : { index: false, follow: false },
});

// On the template's site the page stands by itself, without the sample person's name.
export const metadata: Metadata = demoMode
  ? { ...page, title: { absolute: title }, openGraph: { ...page.openGraph, title, siteName: title }, twitter: { ...page.twitter, title } }
  : page;

/** /builder: a form that writes portfolio.config.ts. Runs fully in the browser. */
export default function BuilderPage() {
  return (
    <BuilderShell isTemplate={portfolio.site.demoMode}>
      <ConfigBuilder />
    </BuilderShell>
  );
}
