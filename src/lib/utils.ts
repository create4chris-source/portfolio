import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  // Use UTC to ensure consistent formatting between server and client
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** True for links that leave the site (http/https). mailto: and tel: are not "external". */
export function isExternalUrl(href: string) {
  return /^https?:\/\//i.test(href);
}

/**
 * Adds the base path (set when the site lives in a sub-folder, like GitHub
 * Pages' /repo-name) to local paths such as "/cv.pdf". Other URLs pass through.
 */
export function withBase(src: string): string;
export function withBase(src: string | undefined): string | undefined;
export function withBase(src: string | undefined) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!src || !base || !src.startsWith("/") || src.startsWith("//")) return src;
  if (src === base || src.startsWith(base + "/")) return src;
  return base + src;
}

/** Props for an <a> tag: external links open in a new tab safely. */
export function linkProps(href: string) {
  return isExternalUrl(href)
    ? { href, target: "_blank", rel: "noopener noreferrer" }
    : { href: withBase(href) };
}
