import { portfolio } from "@/lib/config";
import { loadImage, OgCard, ogOptions } from "@/lib/og";
import { getPost, getSortedPosts, postSlug } from "@/lib/blog";
import { ImageResponse } from "next/og";

// Built once at build time (also lets the site export as static files).
export const dynamic = "force-static";

// Social preview image for each blog post, generated at build time.
export const alt = "Blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  const slugs = getSortedPosts().map((post) => ({ slug: postSlug(post) }));
  return slugs.length ? slugs : [{ slug: "_" }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  return new ImageResponse(
    <OgCard
      p={portfolio}
      avatar={await loadImage(portfolio.profile.avatar)}
      heading={post?.title ?? "Blog"}
      sub={post?.summary ?? ""}
    />,
    await ogOptions(),
  );
}
