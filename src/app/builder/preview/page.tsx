import { Preview } from "@/components/builder/preview";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/** Shown inside the form at /builder. Draws the page from what's saved in this browser. */
export default function PreviewPage() {
  return <Preview />;
}
