import { ConfigBuilder } from "@/components/builder/config-builder";
import { PageShell } from "@/components/page-shell";
import { portfolio } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  path: "/builder",
  title: "Config builder",
  description: "Fill in a form and get a ready-to-paste portfolio.config.ts. Works on a phone.",
  // A tool page, not part of the portfolio itself.
  robots: { index: false, follow: false },
});

/** /builder: a form that writes portfolio.config.ts. Runs fully in the browser. */
export default function BuilderPage() {
  return (
    <PageShell p={portfolio}>
      <ConfigBuilder />
    </PageShell>
  );
}
