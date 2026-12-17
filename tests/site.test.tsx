/**
 * Checks for site-wide helpers: URLs, blog order, code highlighting.
 */
import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { getSortedPosts, postSlug } from "@/lib/blog";
import { resolveSiteUrl } from "@/lib/config";
import { rehypeShiki } from "@/lib/rehype-shiki";
import { pageUrl } from "@/lib/site-url";
import { ExperienceSection } from "@/components/sections/experience";
import { resolvePortfolio } from "@/lib/config";
import userConfig from "../portfolio.config";

const env = { ...process.env };
after(() => {
  process.env = env;
});

describe("site URL", () => {
  it("accepts addresses typed without https://", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    assert.equal(resolveSiteUrl("yourname.com"), "https://yourname.com");
    assert.equal(resolveSiteUrl(" https://you.github.io/portfolio/ "), "https://you.github.io/portfolio");
  });

  it("never crashes on a bad address", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    const original = console.warn;
    console.warn = () => {};
    try {
      assert.match(resolveSiteUrl("http://not a url"), /^https?:\/\//);
    } finally {
      console.warn = original;
    }
  });

  it("pageUrl adds a trailing slash only for static exports", () => {
    delete process.env.STATIC_EXPORT;
    assert.ok(pageUrl("/blog").endsWith("/blog"));
    assert.ok(pageUrl("/").endsWith("/"));
    process.env.STATIC_EXPORT = "true";
    assert.ok(pageUrl("/blog").endsWith("/blog/"));
    delete process.env.STATIC_EXPORT;
  });
});

describe("blog", () => {
  it("lists posts newest first", () => {
    const posts = getSortedPosts();
    for (let i = 1; i < posts.length; i++) assert.ok(posts[i - 1]!.publishedAt >= posts[i]!.publishedAt, postSlug(posts[i]!));
  });

  it("highlights code at build time, for light and dark mode", async () => {
    const tree = {
      type: "root",
      children: [{ type: "element", tagName: "pre", children: [{ type: "element", tagName: "code", properties: { className: ["language-ts"] }, children: [{ type: "text", value: "const a = 1;\n" }] }] }],
    };
    await rehypeShiki()(tree);
    const html = JSON.stringify(tree);
    assert.ok(html.includes("--shiki-light"));
    assert.ok(html.includes("--shiki-dark"));
    assert.ok(html.includes('"data-language":"ts"'));
  });

  it("unknown languages fall back to plain text instead of failing", async () => {
    const tree = { type: "root", children: [{ type: "element", tagName: "pre", children: [{ type: "element", tagName: "code", properties: { className: ["language-nope"] }, children: [{ type: "text", value: "hello" }] }] }] };
    await rehypeShiki()(tree);
    assert.ok(JSON.stringify(tree).includes('"data-language":"text"'));
  });
});

describe("sections handle odd content", () => {
  const base = resolvePortfolio(userConfig, { preset: "developer", presetOnly: true });

  it("a job without a start date doesn't show a stray dash", () => {
    const html = renderToStaticMarkup(
      <ExperienceSection p={{ ...base, experience: { items: [{ company: "Sample Co", role: "Helper", start: "" }] } }} index={0} />,
    );
    assert.ok(!html.includes("–"));
  });
});
