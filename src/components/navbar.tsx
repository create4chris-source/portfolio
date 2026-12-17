import { CustomizeMenu } from "@/components/customize-menu";
import { SOCIAL_LABELS, SocialIconSvg } from "@/components/icons";
import { ModeToggle } from "@/components/mode-toggle";
import type { ResolvedPortfolio } from "@/lib/config";
import { PRESET_META } from "@/presets";
import { cn, linkProps } from "@/lib/utils";
import { Download, House, Notebook } from "lucide-react";
import type { ReactNode } from "react";

export const dockItem =
  "flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer";

function DockLink({ href, label, children, download, className }: { href: string; label: string; children: ReactNode; download?: boolean; className?: string }) {
  return (
    <li className={className}>
      <a {...linkProps(href)} download={download || undefined} aria-label={label} title={label} className={dockItem}>
        {children}
      </a>
    </li>
  );
}

const Divider = () => <li aria-hidden="true" className="mx-0.5 h-6 w-px self-center bg-border" />;

/** Floating bottom bar. Works without JavaScript except the two toggle buttons. */
export function Navbar({ p, homeHref = "/" }: { p: ResolvedPortfolio; homeHref?: string }) {
  const socials = p.socials.filter((s) => s.showInNav).slice(0, 4);
  const presets = p.site.showPresetSwitcher
    ? (Object.keys(PRESET_META) as (keyof typeof PRESET_META)[]).map((name) => ({
        name,
        label: PRESET_META[name].label,
        href: `/presets/${PRESET_META[name].slug}`,
      }))
    : undefined;
  const showCustomize = p.site.showThemePicker || Boolean(presets);

  return (
    <nav aria-label="Main" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-2 pb-[env(safe-area-inset-bottom)]">
      <ul className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border bg-card/85 p-1.5 shadow-lg shadow-primary/5 backdrop-blur-xl [scrollbar-width:none]">
        <DockLink href={homeHref} label="Home">
          <House className="size-[18px]" aria-hidden="true" />
        </DockLink>
        {p.site.blog && (
          <DockLink href="/blog" label="Blog">
            <Notebook className="size-[18px]" aria-hidden="true" />
          </DockLink>
        )}
        {socials.length > 0 && <Divider />}
        {socials.map((s, i) => (
          // On very narrow phones only the first two social links fit in the bar.
          <DockLink key={`${s.url}-${i}`} href={s.url} label={s.label ?? SOCIAL_LABELS[s.icon]} className={i >= 2 ? "max-[400px]:hidden" : undefined}>
            <SocialIconSvg icon={s.icon} className="size-[18px]" />
          </DockLink>
        ))}
        {(p.profile.cv || showCustomize || p.site.showModeToggle) && <Divider />}
        {p.profile.cv && (
          <DockLink href={p.profile.cv.url} label={p.profile.cv.label ?? "Download CV"} download>
            <Download className="size-[18px]" aria-hidden="true" />
          </DockLink>
        )}
        {showCustomize && (
          <li>
            <CustomizeMenu
              className={dockItem}
              defaultTheme={p.site.theme}
              showThemes={p.site.showThemePicker}
              presets={presets}
              currentPreset={p.preset}
            />
          </li>
        )}
        {p.site.showModeToggle && (
          <li>
            <ModeToggle className={cn(dockItem)} />
          </li>
        )}
      </ul>
    </nav>
  );
}
