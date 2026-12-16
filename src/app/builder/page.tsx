import { ConfigBuilder } from "@/components/builder/config-builder";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Config builder",
  description: "Fill in a form and get a ready-to-paste portfolio.config.ts. Works on a phone.",
  alternates: { canonical: "/builder" },
  // A tool page, not part of the portfolio itself.
  robots: { index: false, follow: false },
};

/** /builder: a form that writes portfolio.config.ts. Runs fully in the browser. */
export default function BuilderPage() {
  return (
    <main id="main">
      <ConfigBuilder />
    </main>
  );
}
