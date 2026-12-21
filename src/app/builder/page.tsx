import { ConfigBuilder } from "@/components/builder/config-builder";
import { PageShell } from "@/components/page-shell";
import { portfolio } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  path: "/builder",
  title: "Make your portfolio",
  description: "Pick a template, fill in your details and put your portfolio online for free. Works on a phone.",
  // A tool page, not part of the portfolio itself.
  robots: { index: false, follow: false },
});

/** /builder: a form that writes portfolio.config.ts. Runs fully in the browser. */
export default function BuilderPage() {
  return (
    <PageShell p={portfolio} demoBar={false}>
      <ConfigBuilder />
    </PageShell>
  );
}
