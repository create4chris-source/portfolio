/** Everything the builder remembers. It stays in this browser and is never sent anywhere. */
import { coerceState, type BuilderState } from "./model";
import type { PortfolioContent } from "@/lib/config/types";

export const STORAGE_KEY = "portfolio-builder:v1";
export const PHOTOS_KEY = "portfolio-builder:photos";
export const GITHUB_KEY = "portfolio-builder:github";

/** Which step of the form was open, and which publish steps are ticked off. */
export const PLACE_KEY = "portfolio-builder:place";

/** Picked photos, by the path the config uses: { "/photo.jpg": "data:image/jpeg;base64,..." } */
export type Photos = Record<string, string>;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage blocked
  }
}

/** False when the browser refused (private mode, or the storage is full). */
export function save(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function clearSaved() {
  for (const key of [STORAGE_KEY, PHOTOS_KEY, PLACE_KEY]) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* storage blocked */
    }
  }
}

export function loadState(): BuilderState | null {
  // The Developer sample used to be called Alex; update forms saved back then.
  const saved = read(STORAGE_KEY)
    ?.replaceAll("Alex Example", "Christian Example")
    .replaceAll("/samples/alex.svg", "/samples/christian.svg")
    .replaceAll("Alex shipped our dashboard", "Christian shipped our dashboard");
  if (!saved) return null;
  try {
    return coerceState(JSON.parse(saved));
  } catch {
    return null;
  }
}

export function loadPhotos(): Photos {
  try {
    const raw: unknown = JSON.parse(read(PHOTOS_KEY) ?? "{}");
    return Object.fromEntries(Object.entries(raw as object).filter(([, v]) => typeof v === "string" && v.startsWith("data:image/")));
  } catch {
    return {};
  }
}

export interface Place {
  step: number;
  done: string[];
}

export function loadPlace(): Place {
  try {
    const raw = JSON.parse(read(PLACE_KEY) ?? "{}") as Partial<Place>;
    return { step: Number.isInteger(raw.step) ? raw.step! : 0, done: Array.isArray(raw.done) ? raw.done.map(String) : [] };
  } catch {
    return { step: 0, done: [] };
  }
}

export interface GitHubTarget {
  user: string;
  /** Empty means "<user>.github.io". */
  repo: string;
}

export function loadGitHub(): GitHubTarget {
  try {
    const raw = JSON.parse(read(GITHUB_KEY) ?? "{}") as Partial<GitHubTarget>;
    return { user: String(raw.user ?? ""), repo: String(raw.repo ?? "") };
  } catch {
    return { user: "", repo: "" };
  }
}

/** Swap file paths for the picked photos, so the preview works before anything is uploaded. */
export function withPhotos(content: PortfolioContent, photos: Photos): PortfolioContent {
  return JSON.parse(JSON.stringify(content), (_key, v) => (typeof v === "string" && Object.hasOwn(photos, v) ? photos[v] : v));
}

/** The picked photos the finished file actually uses. */
export function usedPhotos(content: PortfolioContent, photos: Photos): [string, string][] {
  const text = JSON.stringify(content);
  return Object.entries(photos).filter(([path]) => text.includes(JSON.stringify(path)));
}
