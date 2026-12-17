import { portfolio } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BlogList } from "@/components/blog-list";

export const metadata: Metadata = pageMetadata({ path: "/blog", title: "Blog", description: `Writing by ${portfolio.profile.name}.` });

export default function BlogPage() {
  if (!portfolio.site.blog) notFound();
  return <BlogList page={1} />;
}
