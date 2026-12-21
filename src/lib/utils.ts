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

/**
 * Repairs links typed without their beginning: "unilag.edu.ng" becomes
 * "https://unilag.edu.ng" and "me@mail.com" becomes "mailto:me@mail.com".
 */
export function fixLink(href: string) {
  const link = href.trim();
  if (/^[^\s@/:]+@[^\s@/:]+\.[a-z]{2,}$/i.test(link)) return `mailto:${link}`;
  return /^[a-z\d-]+(\.[a-z\d-]+)*\.[a-z]{2,}(:\d+)?([/?#].*)?$/i.test(link) ? `https://${link}` : link;
}

/** Props for an <a> tag: external links open in a new tab safely. */
export function linkProps(typed: string) {
  const href = fixLink(typed);
  return isExternalUrl(href)
    ? { href, target: "_blank", rel: "noopener noreferrer" }
    : { href: withBase(href) };
}
