/**
 * Highlights ```code blocks``` in blog posts at build time with Shiki.
 * Visitors get finished, colored HTML: no highlighter JavaScript, no flash of
 * plain text. Colors for light and dark mode come from CSS variables
 * (--shiki-light / --shiki-dark, see globals.css).
 */
import { bundledLanguages, codeToHast } from "shiki";

// Minimal HAST shapes, so we don't depend on @types/hast directly.
interface Text { type: "text"; value: string }
interface Element { type: "element"; tagName: string; properties?: Record<string, unknown>; children: Node[] }
type Node = Text | Element | { type: string; children?: Node[] };

const isElement = (n: Node, tag?: string): n is Element => n.type === "element" && (!tag || (n as Element).tagName === tag);

function textOf(node: Node): string {
  if (node.type === "text") return (node as Text).value;
  return ((node as Element).children ?? []).map(textOf).join("");
}

function languageOf(code: Element): string {
  const cls = code.properties?.className;
  const list = Array.isArray(cls) ? cls.map(String) : typeof cls === "string" ? cls.split(" ") : [];
  const lang = list.find((c) => c.startsWith("language-"))?.slice("language-".length).toLowerCase();
  return lang && lang in bundledLanguages ? lang : "text";
}

export function rehypeShiki() {
  return async (tree: Node) => {
    const jobs: Promise<void>[] = [];
    const walk = (node: Node) => {
      for (const child of (node as Element).children ?? []) {
        const code = isElement(child, "pre") ? child.children.find((c): c is Element => isElement(c, "code")) : undefined;
        if (code) jobs.push(highlight(child as Element, code));
        else walk(child);
      }
    };
    walk(tree);
    await Promise.all(jobs);
  };
}

async function highlight(pre: Element, code: Element) {
  const source = textOf(code).replace(/\n$/, "");
  const lang = languageOf(code);
  const result = (await codeToHast(source, {
    lang,
    // The "-default" versions have enough contrast for small text.
    themes: { light: "github-light-default", dark: "github-dark-default" },
    defaultColor: false,
  })) as unknown as Element;
  const shikiPre = result.children.find((c): c is Element => isElement(c, "pre"));
  const shikiCode = shikiPre?.children.find((c): c is Element => isElement(c, "code"));
  if (!shikiCode) return;
  code.children = shikiCode.children;
  code.properties = { ...code.properties, className: ["shiki", `language-${lang}`], "data-language": lang };
  pre.properties = { ...pre.properties, className: ["shiki"] };
}
