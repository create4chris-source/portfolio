import { portfolio } from "@/lib/config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BlogList } from "@/components/blog-list";

export const metadata: Metadata = {
  title: "Blog",
  description: `Writing by ${portfolio.profile.name}.`,
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  if (!portfolio.site.blog) notFound();
  return <BlogList page={1} />;
}
