import { allPosts } from "content-collections";

export type Post = (typeof allPosts)[number];

/** "content/my-post.mdx" -> "my-post" */
export const postSlug = (post: Post) => post._meta.path.replace(/\.mdx$/, "");

/** Newest first. Posts with the same date keep a stable order (by slug). */
export function getSortedPosts(): Post[] {
  return [...allPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || postSlug(a).localeCompare(postSlug(b)));
}

export const getPost = (slug: string) => allPosts.find((p) => postSlug(p) === slug);

/** True while the posts that came with the template are still in /content. */
export const hasSamplePosts = allPosts.some((p) => p.sample);
