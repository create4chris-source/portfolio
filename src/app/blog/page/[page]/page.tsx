import { portfolio } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BlogList, getTotalPages } from "@/components/blog-list";

// Pages 2..N are built ahead of time, so this works on static hosts too.
export const dynamicParams = false;

export function generateStaticParams() {
  const total = portfolio.site.blog ? getTotalPages() : 1;
  const pages = Array.from({ length: total - 1 }, (_, i) => ({ page: String(i + 2) }));
  // Next.js needs at least one entry; "_" renders the 404 page.
  return pages.length > 0 ? pages : [{ page: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params;
  return pageMetadata({ path: `/blog/page/${page}`, title: `Blog · page ${page}`, description: `Writing by ${portfolio.profile.name}.` });
}

export default async function BlogPagedPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const n = Number(page);
  if (!portfolio.site.blog || !Number.isInteger(n) || n < 2 || n > getTotalPages()) notFound();
  return <BlogList page={n} />;
}
