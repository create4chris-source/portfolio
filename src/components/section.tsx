import { cn, withBase } from "@/lib/utils";
import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  /** Position on the page, used to stagger the entrance animation. */
  index?: number;
}

/** Shared wrapper: anchor id, accessible heading and entrance animation. */
export function Section({ id, title, subtitle, children, className, index = 0 }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn("animate-fade-up scroll-mt-6", className)}
      style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}
    >
      {title && (
        <div className="mb-6 space-y-1.5">
          <h2 id={headingId} className="text-xl font-semibold tracking-tight sm:text-2xl">
            {title}
          </h2>
          {subtitle && <p className="text-sm text-muted-foreground sm:text-base">{subtitle}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Small round logo, or the first letter when there is no image. */
export function LogoMark({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  const base = cn(
    "size-10 flex-none overflow-hidden rounded-full border bg-card ring-2 ring-border/40",
    className,
  );
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={withBase(src)} alt={alt} width={40} height={40} loading="lazy" decoding="async" className={cn(base, "object-contain")} />;
  }
  return (
    <span aria-hidden="true" className={cn(base, "flex items-center justify-center bg-accent text-sm font-semibold text-accent-foreground")}>
      {alt.charAt(0).toUpperCase()}
    </span>
  );
}
