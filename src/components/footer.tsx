import type { ResolvedPortfolio } from "@/lib/config";

/** Footer with credits, plus a reminder while sample content is still showing. */
export function Footer({ p }: { p: ResolvedPortfolio }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 space-y-4 border-t pt-8 text-center text-xs text-muted-foreground">
      {p.sampleSections.length > 0 && (
        <p role="note" className="mx-auto max-w-md rounded-lg border border-dashed px-4 py-3">
          <strong className="font-semibold text-foreground">Sample content:</strong> {p.sampleSections.join(", ")} still
          use the &ldquo;{p.preset}&rdquo; preset. Edit <code>portfolio.config.ts</code> to replace them.
        </p>
      )}
      <p>
        © {year} {p.profile.name}. Built with the open-source{" "}
        <a
          href="https://github.com/create4chris-source/portfolio"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 hover:text-foreground"
        >
          portfolio template
        </a>
        .
      </p>
    </footer>
  );
}
