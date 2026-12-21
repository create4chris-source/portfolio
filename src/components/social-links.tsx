import { SOCIAL_LABELS, SocialIconSvg } from "@/components/icons";
import type { SocialLink } from "@/lib/config/types";
import { linkProps } from "@/lib/utils";

/** Social links with their names written out, for use on the color field. */
export function SocialLinks({ socials }: { socials: SocialLink[] }) {
  if (!socials?.length) return null;
  return (
    <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-2" aria-label="Social links">
      {socials.map((s, i) => (
        <li key={`${s.url}-${i}`}>
          <a
            {...linkProps(s.url)}
            className="inline-flex min-h-11 items-center gap-2 font-medium decoration-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-field-foreground"
          >
            <SocialIconSvg icon={s.icon} className="size-[18px]" />
            {s.label ?? SOCIAL_LABELS[s.icon]}
          </a>
        </li>
      ))}
    </ul>
  );
}
