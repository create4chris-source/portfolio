import { getSortedPosts, postSlug } from "@/lib/blog";
import { paginate } from "@/lib/pagination";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export const PAGE_SIZE = 5;

export function getTotalPages() {
  return Math.max(1, Math.ceil(getSortedPosts().length / PAGE_SIZE));
}

export function blogPageHref(page: number) {
  return page <= 1 ? "/blog" : `/blog/page/${page}`;
}

const pagerCls =
  "inline-flex h-10 items-center justify-center rounded-lg border border-border px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Blog index for one page of posts. Page 1 lives at /blog, the rest at /blog/page/N. */
export function BlogList({ page }: { page: number }) {
  const posts = getSortedPosts();
  const { items, pagination } = paginate(posts, { page, pageSize: PAGE_SIZE });

  return (
    <section aria-labelledby="blog-heading">
      <h1 id="blog-heading" className="display mb-3 text-4xl sm:text-5xl">
        Blog
      </h1>
      <p className="mb-10 text-lg text-muted-foreground">Notes, guides and updates.</p>

      {items.length > 0 ? (
        <>
          <ol className="divide-y divide-border border-y border-border" start={(pagination.page - 1) * PAGE_SIZE + 1}>
            {items.map((post) => {
              const slug = postSlug(post);
              return (
                <li key={slug}>
                  <Link
                    href={`/blog/${slug}`}
                    className="group block py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="flex flex-col gap-y-2">
                      <span className="text-balance text-xl font-semibold leading-snug tracking-tight decoration-2 underline-offset-4 group-hover:underline sm:text-2xl">
                        {post.title}
                      </span>
                      {post.summary && <span className="max-w-prose text-pretty leading-relaxed text-muted-foreground">{post.summary}</span>}
                      <time dateTime={post.publishedAt} className="text-sm text-muted-foreground">
                        {formatDate(post.publishedAt)}
                      </time>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>

          {pagination.totalPages > 1 && (
            <nav aria-label="Blog pages" className="mt-8 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                {pagination.hasPreviousPage ? (
                  <Link href={blogPageHref(pagination.page - 1)} rel="prev" className={`${pagerCls} hover:bg-accent`}>
                    Newer
                  </Link>
                ) : (
                  <span aria-disabled="true" className={`${pagerCls} border-dashed text-muted-foreground`}>
                    Newer
                  </span>
                )}
                {pagination.hasNextPage ? (
                  <Link href={blogPageHref(pagination.page + 1)} rel="next" className={`${pagerCls} hover:bg-accent`}>
                    Older
                  </Link>
                ) : (
                  <span aria-disabled="true" className={`${pagerCls} border-dashed text-muted-foreground`}>
                    Older
                  </span>
                )}
              </div>
            </nav>
          )}
        </>
      ) : (
        <p className="rounded-xl border border-border px-4 py-12 text-center text-muted-foreground">No posts yet.</p>
      )}
    </section>
  );
}
