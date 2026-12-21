import { hasSamplePosts } from "@/lib/blog";
import type { ResolvedPortfolio } from "@/lib/config";
import { withBase } from "@/lib/utils";

const link = "underline underline-offset-4 hover:decoration-2";

/** Footer with credits, plus a reminder while sample content is still showing. */
export function Footer({ p }: { p: ResolvedPortfolio }) {
  const samples: string[] = [...p.sampleSections];
  if (!p.site.demoMode && p.site.blog && hasSamplePosts) samples.push("blog posts");
  return (
    <footer className="field text-sm">
      <div className="wrap flex flex-col gap-4 pb-10 pt-8 sm:flex-row sm:items-baseline sm:justify-between">
        <p>
          © {new Date().getFullYear()} {p.profile.name}
        </p>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          {p.site.demoMode && (
            <a href={withBase("/builder")} className={link}>
              Make your own with the form builder
            </a>
          )}
          <a href="https://github.com/create4chris-source/portfolio" target="_blank" rel="noopener noreferrer" className={link}>
            Get this template
          </a>
        </p>
      </div>
      {samples.length > 0 && (
        <div role="note" className="bg-foreground py-4 text-background">
          <p className="wrap">
            <strong className="font-semibold">Sample content on this page:</strong> {samples.join(", ")}. Replace it in <code>portfolio.config.ts</code>
            {samples.includes("blog posts") && (
              <>
                {" "}and the <code>content</code> folder
              </>
            )}
            , and this note goes away.
          </p>
        </div>
      )}
    </footer>
  );
}
