"use client";

import { Menu } from "lucide-react";
import { useId, useRef } from "react";

interface MenuLink {
  label: string;
  href: string;
  target?: string;
  rel?: string;
  download?: boolean;
}

/** Phone menu. The browser's popover handles Escape, tapping outside and focus. */
export function MobileMenu({ links, className }: { links: MenuLink[]; className?: string }) {
  const id = useId();
  const ref = useRef<HTMLElement>(null);
  if (!links.length) return null;
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label="Menu"
        className={className}
        onClick={(e) => {
          // The demo bar can push the header down, so open right below it.
          const bottom = e.currentTarget.closest("header")?.getBoundingClientRect().bottom ?? 64;
          ref.current?.style.setProperty("top", `${bottom}px`);
        }}
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>
      <nav
        id={id}
        ref={ref}
        popover="auto"
        aria-label="Menu"
        className="field inset-x-0 bottom-auto top-16 m-0 max-h-[calc(100dvh-4rem)] w-full max-w-none overflow-y-auto border-0 px-5 pb-8 pt-2 sm:px-8 lg:hidden"
      >
        <ul>
          {links.map(({ label, ...link }) => (
            <li key={label + link.href}>
              <a
                {...link}
                onClick={() => ref.current?.hidePopover()}
                className="block py-2.5 text-2xl font-semibold focus-visible:outline-2 focus-visible:outline-field-foreground"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
