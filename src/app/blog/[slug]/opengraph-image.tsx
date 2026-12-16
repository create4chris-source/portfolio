import { portfolio } from "@/lib/config";
import { loadImage, OgCard } from "@/lib/og";
import { allPosts } from "content-collections";
import { ImageResponse } from "next/og";

// Built once at build time (also lets the site export as static files).
export const dynamic = "force-static";

// Social preview image for each blog post, generated at build time.
export const alt = "Blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return allPosts.map((post) => ({ slug: post._meta.path.replace(/\.mdx$/, "") }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = allPosts.find((p) => p._meta.path.replace(/\.mdx$/, "") === slug);
  return new ImageResponse(
    <OgCard
      p={portfolio}
      avatar={await loadImage(portfolio.profile.avatar)}
      heading={post?.title ?? "Blog"}
      sub={post?.summary ?? ""}
    />,
    size,
  );
}
