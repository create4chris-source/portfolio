/**
 * Turns a PortfolioConfig into the text of portfolio.config.ts.
 * Strings go through JSON.stringify, so quotes, backslashes and line breaks
 * are always escaped and the file can't break the build.
 */
import type { PortfolioConfig } from "@/lib/config/types";

const MAX_LINE = 100;
const IDENT = /^[A-Za-z_$][\w$]*$/;

/** A safe TypeScript string literal. */
export function quote(s: string): string {
  // JSON escapes ", \ and control characters. U+2028/U+2029 are valid in TS
  // strings but confuse some editors, so escape them too.
  return JSON.stringify(s).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

const key = (k: string) => (IDENT.test(k) ? k : quote(k));

function inline(value: unknown): string | null {
  if (value === null) return "null";
  if (typeof value === "string") return quote(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    const parts = value.map(inline);
    return parts.some((p) => p === null) ? null : `[${parts.join(", ")}]`;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined);
    // Objects inside objects go on their own lines; easier to read.
    if (entries.some(([, v]) => typeof v === "object" && v !== null && !Array.isArray(v))) return null;
    const parts = entries.map(([k, v]) => {
      const s = inline(v);
      return s === null ? null : `${key(k)}: ${s}`;
    });
    if (parts.some((p) => p === null)) return null;
    return parts.length ? `{ ${parts.join(", ")} }` : "{}";
  }
  throw new Error(`Unsupported value: ${String(value)}`);
}

/** Pretty-print a value as a TypeScript literal. */
export function literal(value: unknown, indent = "", prefixLength = 0): string {
  const one = inline(value);
  if (one !== null && indent.length + prefixLength + one.length <= MAX_LINE && !one.includes("\\n")) return one;
  if (one !== null && typeof value === "string") return one; // long strings stay on one line
  const inner = indent + "  ";
  if (Array.isArray(value)) {
    if (!value.length) return "[]";
    return `[\n${value.map((v) => `${inner}${literal(v, inner)},`).join("\n")}\n${indent}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined);
  if (!entries.length) return "{}";
  const lines = entries.map(([k, v]) => {
    const prefix = `${key(k)}: `;
    return `${inner}${prefix}${literal(v, inner, prefix.length + 1)},`;
  });
  return `{\n${lines.join("\n")}\n${indent}}`;
}

const HEADER = `/**
 * portfolio.config.ts, made with the config builder (/builder on your site).
 *
 * Keep this file in the root of your repo. Every section you see on the page
 * comes from here. You can come back to the builder and paste this file into
 * "Import" to keep editing it in a form.
 *
 * Photos, videos and your CV go in the /public folder.
 * "/me.jpg" means the file public/me.jpg.
 */
import { definePortfolio } from "@/lib/config/define";
`;

const NOTES: Record<string, string> = {
  preset: `// Fallback content for anything left out: "developer" | "designer" | "videoCreator"`,
  site: `// Themes: "mono" | "ocean" | "forest" | "sunset" | "orchid". colorMode: "light" | "dark" | "system"`,
  sections: `// true = show, false = hide. Empty sections hide on their own.`,
  profile: `// Your details`,
};

export function generateConfigSource(config: PortfolioConfig): string {
  const body = Object.entries(config)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => {
      const note = NOTES[k] ? `  ${NOTES[k]}\n` : "";
      return `${note}  ${key(k)}: ${literal(v, "  ", k.length + 2)},`;
    })
    .join("\n");
  return `${HEADER}\nexport default definePortfolio({\n${body}\n});\n`;
}
