import { getPost, getSortedPosts, postSlug, type Post } from "@/lib/blog";
import { portfolio } from "@/lib/config";
import { formatDate } from "@/lib/utils";
import { mdxComponents } from "@/mdx-components";
import { MDXContent } from "@content-collections/mdx/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = getSortedPosts().map((post) => ({ slug: postSlug(post) }));
  // Static exports need at least one entry; "_" renders the 404 page.
  return slugs.length ? slugs : [{ slug: "_" }];
}

/** Absolute URL for a post's cover image (local paths live in /public). */
const imageUrl = (image: string) => (/^https?:\/\//.test(image) ? image : `${portfolio.site.url}${image}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const { title, summary: description, image } = post;
  const images = image ? [imageUrl(image)] : undefined;
  return {
    title,
    description,
    authors: [{ name: post.author ?? portfolio.profile.name }],
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      siteName: portfolio.profile.name,
      authors: [post.author ?? portfolio.profile.name],
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      url: `/blog/${slug}`,
      ...(images && { images }),
    },
    twitter: { card: "summary_large_image", title, description, creator: portfolio.site.twitterHandle || undefined, ...(images && { images }) },
  };
}

const divider = {
  maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
  WebkitMaskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
};

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  if (!portfolio.site.blog) notFound();
  const posts = getSortedPosts();
  const index = posts.findIndex((p) => postSlug(p) === slug);
  const post = posts[index];
  if (!post) notFound();

  // Posts are newest first: "previous" is the older post, "next" the newer one.
  const newer = index > 0 ? posts[index - 1] : undefined;
  const older = index < posts.length - 1 ? posts[index + 1] : undefined;
  const url = `${portfolio.site.url}/blog/${slug}`;

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    description: post.summary,
    image: post.image ? imageUrl(post.image) : `${url}/opengraph-image`,
    url,
    mainEntityOfPage: url,
    author: { "@type": "Person", name: post.author ?? portfolio.profile.name, url: portfolio.site.url },
  }).replace(/</g, "\\u003c");

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Link
        href="/blog"
        className="group mb-6 inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft className="size-3.5 transition-transform group-hover:-translate-x-px" aria-hidden="true" />
        All posts
      </Link>
      <header className="flex flex-col gap-4">
        <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tighter md:text-4xl">{post.title}</h1>
        <p className="text-sm text-muted-foreground">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          {post.updatedAt && post.updatedAt !== post.publishedAt && (
            <>
              {" "}· Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
            </>
          )}
        </p>
      </header>
      <div className="my-6 h-px w-full bg-border" style={divider} />
      <div className="prose max-w-full text-pretty font-sans leading-relaxed text-muted-foreground dark:prose-invert">
        <MDXContent code={post.mdx} components={mdxComponents} />
      </div>

      <nav aria-label="More posts" className="mt-12 pt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row">
          {older ? <PostLink post={older} label="Older post" /> : <div className="hidden flex-1 sm:block" />}
          {newer ? <PostLink post={newer} label="Newer post" align="right" /> : <div className="hidden flex-1 sm:block" />}
        </div>
      </nav>
    </article>
  );
}

function PostLink({ post, label, align }: { post: Post; label: string; align?: "right" }) {
  const Icon = align ? ChevronRight : ChevronLeft;
  return (
    <Link
      href={`/blog/${postSlug(post)}`}
      className={`group flex flex-1 flex-col gap-1 rounded-lg border border-border p-4 transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${align ? "text-right" : ""}`}
    >
      <span className={`flex items-center gap-1 text-xs text-muted-foreground ${align ? "justify-end" : ""}`}>
        {!align && <Icon className="size-3" aria-hidden="true" />}
        {label}
        {align && <Icon className="size-3" aria-hidden="true" />}
      </span>
      <span className="wrap-break-word text-sm font-medium">{post.title}</span>
    </Link>
  );
}


