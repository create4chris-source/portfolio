import { SOCIAL_LABELS, SocialIconSvg } from "@/components/icons";
import type { SocialLink } from "@/lib/config/types";
import { linkProps } from "@/lib/utils";

/** A row of round social icon links with accessible names. */
export function SocialLinks({ socials }: { socials: SocialLink[] }) {
  if (!socials?.length) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Social links">
      {socials.map((s, i) => {
        const label = s.label ?? SOCIAL_LABELS[s.icon];
        return (
          <li key={`${s.url}-${i}`}>
            <a
              {...linkProps(s.url)}
              aria-label={label}
              title={label}
              className="flex size-11 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <SocialIconSvg icon={s.icon} className="size-[18px]" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
