import { cn, withBase } from "@/lib/utils";
import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Heading above the content instead of beside it. For sections that need the full width. */
  wide?: boolean;
}

/** Shared section: heading on the left, content on the right (stacked on phones). */
export function Section({ id, title, subtitle, children, wide }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn("wrap grid gap-x-12 gap-y-8 pt-20 sm:pt-28", !wide && "lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]")}
    >
      <div className="space-y-3">
        <h2 id={`${id}-heading`} className={cn("display", wide ? "text-4xl sm:text-5xl" : "text-3xl")}>
          {title}
        </h2>
        {subtitle && <p className="max-w-prose text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** A company or school logo. Renders nothing without an image. */
export function Logo({ src }: { src?: string }) {
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={withBase(src)} alt="" width={40} height={40} loading="lazy" decoding="async" className="size-10 flex-none rounded-md object-contain" />;
}

/** Rows used by services, jobs, schools and certificates. */
export const rows = "divide-y divide-border border-y border-border";
/** Text link on the plain background. */
export const textLink = "font-medium text-primary underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
