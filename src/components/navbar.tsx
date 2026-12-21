import { CustomizeMenu } from "@/components/customize-menu";
import { SOCIAL_LABELS, SocialIconSvg } from "@/components/icons";
import { MobileMenu } from "@/components/mobile-menu";
import { ModeToggle } from "@/components/mode-toggle";
import { isSectionVisible, type ResolvedPortfolio, type SectionId } from "@/lib/config";
import { cn, linkProps, withBase } from "@/lib/utils";
import { PRESET_META } from "@/presets";

const NAV_SECTIONS: [SectionId, string][] = [
  ["projects", "Work"],
  ["about", "About"],
  ["services", "Services"],
  ["experience", "Experience"],
  ["contact", "Contact"],
];

const iconButton =
  "flex size-11 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-field-foreground/15 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-field-foreground lg:size-10";

/** Top bar: your name, links to the sections you switched on, and the theme buttons. */
export function Navbar({ p, homeHref = "/" }: { p: ResolvedPortfolio; homeHref?: string }) {
  const socials = p.socials.filter((s) => s.showInNav).slice(0, 4);
  const presets = p.site.showPresetSwitcher
    ? (Object.keys(PRESET_META) as (keyof typeof PRESET_META)[]).map((name) => ({
        name,
        label: PRESET_META[name].label,
        href: `/presets/${PRESET_META[name].slug}`,
      }))
    : undefined;
  const home = withBase(homeHref);
  const links = NAV_SECTIONS.filter(([id]) => isSectionVisible(p, id)).map(([id, label]) => ({ label, href: `${home}#${id}` }));
  if (p.site.blog) links.splice(-1, 0, { label: "Blog", href: withBase("/blog") });

  return (
    <header className="field sticky top-0 z-40">
      <div className="wrap flex h-16 items-center gap-2">
        <a href={home} className="mr-auto min-w-0 truncate rounded-sm py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-field-foreground">
          {p.profile.name}
        </a>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="rounded-md px-3 py-2.5 text-sm font-medium decoration-2 underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-field-foreground">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {socials.length > 0 && (
          <ul className="ml-2 hidden items-center lg:flex">
            {socials.map((s, i) => {
              const label = s.label ?? SOCIAL_LABELS[s.icon];
              return (
                <li key={`${s.url}-${i}`}>
                  <a {...linkProps(s.url)} aria-label={label} title={label} className={iconButton}>
                    <SocialIconSvg icon={s.icon} className="size-[18px]" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
        <div className="-mr-2 flex items-center">
          {(p.site.showThemePicker || presets) && (
            <CustomizeMenu className={iconButton} defaultTheme={p.site.theme} showThemes={p.site.showThemePicker} presets={presets} currentPreset={p.preset} />
          )}
          {p.site.showModeToggle && <ModeToggle className={iconButton} />}
          <MobileMenu
            className={cn(iconButton, "lg:hidden")}
            links={[
              ...links,
              ...(p.profile.cv ? [{ label: p.profile.cv.label ?? "Download CV", href: withBase(p.profile.cv.url), download: true }] : []),
              ...socials.map((s) => ({ ...linkProps(s.url), label: s.label ?? SOCIAL_LABELS[s.icon] })),
            ]}
          />
        </div>
      </div>
    </header>
  );
}
