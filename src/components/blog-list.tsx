import { getSortedPosts, postSlug } from "@/lib/blog";
import { paginate } from "@/lib/pagination";
import { formatDate } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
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
    <section aria-labelledby="blog-heading" className="animate-fade-up">
      <h1 id="blog-heading" className="mb-2 flex items-center gap-2 text-2xl font-semibold tracking-tight">
        Blog
        <span className="rounded-md border border-border bg-card px-2 py-1 text-sm font-normal text-muted-foreground">
          {posts.length} {posts.length === 1 ? "post" : "posts"}
        </span>
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">Notes, guides and updates.</p>

      {items.length > 0 ? (
        <>
          <ol className="flex flex-col gap-5" start={(pagination.page - 1) * PAGE_SIZE + 1}>
            {items.map((post, i) => {
              const slug = postSlug(post);
              const n = (pagination.page - 1) * PAGE_SIZE + i + 1;
              return (
                <li key={slug}>
                  <Link
                    href={`/blog/${slug}`}
                    className="group flex items-start gap-x-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <span aria-hidden="true" className="mt-[5px] font-mono text-xs font-medium tabular-nums">
                      {String(n).padStart(2, "0")}.
                    </span>
                    <span className="flex flex-1 flex-col gap-y-1.5">
                      <span className="text-lg font-medium tracking-tight">
                        {post.title}
                        <ChevronRight
                          className="ml-1 inline-block size-4 -translate-x-2 stroke-3 text-muted-foreground opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </span>
                      {post.summary && <span className="text-sm text-muted-foreground">{post.summary}</span>}
                      <time dateTime={post.publishedAt} className="text-xs text-muted-foreground">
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
