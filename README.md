<div align="center">

# Portfolio Template

A free, open-source portfolio site you can make your own by editing **one file**.
Pick a preset, pick a color, add your details, deploy. No coding needed.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fcreate4chris-source%2Fportfolio&project-name=my-portfolio&repository-name=my-portfolio)

**[Live demo](https://portfolio-template-demo-one.vercel.app)** · [Developer](https://portfolio-template-demo-one.vercel.app/presets/developer) · [Designer](https://portfolio-template-demo-one.vercel.app/presets/designer) · [Video Creator](https://portfolio-template-demo-one.vercel.app/presets/video-creator)

If the Vercel link doesn't open on your network, try the copy on GitHub Pages: **[create4chris-source.github.io/portfolio](https://create4chris-source.github.io/portfolio/)**

Don't want to edit code? Fill in the **[config builder](https://create4chris-source.github.io/portfolio/builder/)** form and paste the file it gives you.

<img src="docs/screenshots/desktop-developer-light.png" alt="Developer preset on desktop, light mode, Ocean theme" width="100%">

</div>

## Screenshots

| Developer, Ocean, light | Designer, Orchid, dark | Video Creator, Sunset, dark |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-developer-light.png" alt="Developer preset on a phone" width="260"> | <img src="docs/screenshots/mobile-designer-dark.png" alt="Designer preset on a phone in dark mode" width="260"> | <img src="docs/screenshots/mobile-video-dark.png" alt="Video Creator preset on a phone in dark mode" width="260"> |

<img src="docs/screenshots/desktop-designer-dark.png" alt="Designer preset on desktop, dark mode" width="49%"> <img src="docs/screenshots/desktop-video-light.png" alt="Video Creator preset on desktop" width="49%">

## Features

- **One config file.** Everything you see on the page comes from [`portfolio.config.ts`](./portfolio.config.ts). Every field has a comment.
- **3 presets:** Developer, Designer and Video Creator, each filled with clearly fake sample content.
- **10 sections:** Hero, Projects, About, Services, Experience, Education, Skills, Certifications, Testimonials, Contact. Switch any of them off with `false`. Empty sections hide on their own. You can also change their order.
- **5 color themes** (Mono, Ocean, Forest, Sunset, Orchid), each with light and dark mode. The theme colors the header, the opening screen and the contact section, so changing it changes the whole site.
- **Photos, videos and a CV.** Use images anywhere, embed YouTube, Vimeo or your own `.mp4`, and offer a CV download button.
- **SEO built in:** page title and description, social preview image, favicon, `sitemap.xml`, `robots.txt` and structured data, all generated from your config.
- **Mobile first.** Tested at 360px, 390px, 768px and desktop widths.
- **Optional extras:** a Markdown blog, a contact form (Formspree or similar, no keys needed) and Google Analytics. All off unless you turn them on.

## Make it yours in 5 minutes

### On a computer

1. Click **Use this template** at the top of this page, then **Create a new repository**. (Or click the **Deploy with Vercel** button above, which copies the repo and deploys it in one go.)
2. Open `portfolio.config.ts` and change the details: name, role, photo, links.
3. Put your photo and CV in the `public` folder, for example `public/me.jpg` and `public/cv.pdf`, then point the config at them: `avatar: "/me.jpg"`, `cv: { url: "/cv.pdf" }`.
4. Commit. If you deployed with Vercel, the site updates by itself in about a minute.

### On a phone

You can do the whole thing from the GitHub website in your phone's browser.

First, get your own copy: tap **Deploy with Vercel** above and sign in with GitHub. Vercel copies this repo into your account and gives you a live link.

**Easiest way: use the form.** The [config builder](https://create4chris-source.github.io/portfolio/builder/) (also at `/builder` on your own site) writes `portfolio.config.ts` for you, so you never have to worry about a missing quote or comma.

1. Open the [config builder](https://create4chris-source.github.io/portfolio/builder/). It starts with sample content so you can see what goes where.
2. Fill in your details. Use **Add** and **Remove** to change the list of jobs, schools, projects and so on. Your progress is kept in that browser, so you can close the tab and come back.
3. Tap **Copy** at the bottom of the page.
4. In your repo on github.com, tap `portfolio.config.ts`, then the **pencil** icon.
5. Select all the text in the file, paste, and tap **Commit changes**.

Photos and your CV still go in the `public` folder (**Add file → Upload files**). In the form, type the file name with a slash in front, for example `/photo.jpg` or `/cv.pdf`.

Already changed your config by hand? Paste it into **Import** at the top of the builder and keep editing it there. The builder only reads the text; it never runs it.

**Or edit the file directly:**

1. Open your new repo on github.com and tap `portfolio.config.ts`.
2. Tap the **pencil** icon (Edit). Change the text between the quotes, for example `name: "Alex Example"` becomes `name: "Your Name"`.
3. Tap **Commit changes**. Vercel rebuilds your site in about a minute.
4. To add a photo or CV: go to the `public` folder, tap **Add file → Upload files**, pick the file, commit. Then edit the config to use it, for example `avatar: "/my-photo.jpg"`.

Tip: if the site stops updating after an edit, a quote or comma is probably missing. Open the latest deployment in the Vercel app to see the exact line, or paste your file into the builder's **Import** box, which points to the line it can't read.

### Pick a preset and theme

```ts
preset: "designer",   // "developer" | "designer" | "videoCreator"
site: {
  theme: "orchid",    // "mono" | "ocean" | "forest" | "sunset" | "orchid"
  colorMode: "system" // "light" | "dark" | "system"
}
```

Any section you have not written yourself shows the preset's sample content. While sample text is left anywhere on the page, even one fake quote, a "Sample content" note at the bottom says which sections still have it. The config builder shows the same list.

To replace a section such as `projects`, copy it from `src/presets/developer.ts` (or `designer.ts`, `video-creator.ts`) into `portfolio.config.ts` and edit it.

### Turn sections on or off

```ts
sections: {
  services: false,       // hidden
  testimonials: false,   // hidden
  // ...the rest stay true
},
sectionOrder: ["hero", "projects", "about", "contact"], // optional
```

### Show your projects as pictures or as a list

```ts
projects: {
  layout: "showcase", // big pictures, for visual work (the default)
  // layout: "list",  // compact rows, for work that is mostly text
  items: [/* ... */],
}
```

The first project gets the most space, so put your best one first.

### Videos

```ts
video: { url: "https://www.youtube.com/watch?v=VIDEO_ID", title: "My showreel" }
video: { url: "https://vimeo.com/123456", title: "Brand film" }
video: { url: "/videos/clip.mp4", title: "Product demo" } // file in public/videos
```

YouTube and Vimeo players only load after a visitor taps play, which keeps the page fast.

### Your own domain and URL

Set `site.url` to your address (for example `"https://janedoe.com"`). If you leave it empty, the site uses your Vercel address automatically. You can also set the `NEXT_PUBLIC_SITE_URL` environment variable in Vercel instead. See [`.env.example`](./.env.example). The site needs no API keys or secrets.

### Blog

Posts are Markdown (`.mdx`) files in the `content` folder. Set `site.blog: false` to remove the blog completely. Each post starts with a few lines like these:

```md
---
title: "My first post"
publishedAt: "2026-01-15"
summary: "One sentence that shows in the post list and in link previews."
---

Write the post here. **Markdown** works.
```

The posts that come with the template have `sample: true`. Delete them, or write over them and remove that line.

You can also add `updatedAt`, `author` and `image` (a cover for link previews, for example `"/blog/cover.png"` in `public/blog`). The file name becomes the address: `content/my-first-post.mdx` is `/blog/my-first-post`.

Code blocks get colors when the site is built, so readers don't download a highlighter. Put a file name after the language to show it above the code: ` ```ts title="utils.ts" `.

### Host on GitHub Pages instead of Vercel

GitHub Pages is free and needs no other account. Some mobile networks block `vercel.app` addresses, so it also works as a backup. Your site ends up at `https://<your-username>.github.io/<repo-name>/`.

1. In your repo, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Open **Settings → Secrets and variables → Actions**, go to the **Variables** tab, and add a variable named `GITHUB_PAGES` with the value `true`.
3. Edit any file and commit, or open the **Actions** tab, pick **GitHub Pages** and press **Run workflow**.

The first build takes about two minutes. After that, every change to `main` updates the site. The workflow lives in [`.github/workflows/pages.yml`](./.github/workflows/pages.yml).

A few things work differently on Pages, because it only serves plain files:

- The contact form needs an outside service such as Formspree (set `contact.formEndpoint`). It needs one on Vercel too.
- The security headers in `next.config.mjs` aren't sent.
- If you use your own domain on Pages, set `site.url` to it.

## What was improved over the original

This project started as a fork of [dillionverma/portfolio](https://github.com/dillionverma/portfolio) (now maintained at magicuidesign/portfolio). It is a great single-person portfolio. This version turns it into a reusable template.

| Area | Before | After |
| --- | --- | --- |
| Security | Next.js 16.1.1 and dependencies with 84 known advisories (5 critical) | Next.js 16.5.3, all packages updated, `pnpm audit` reports none |
| Setup | Data mixed with React components; some text hard-coded in components | One commented config file; components never need editing |
| Content | Original owner's name, photo, employers and links | Removed; fake placeholder data and generated images |
| Sections | 6 fixed sections | 10 sections, each toggleable, auto-hiding when empty, reorderable |
| Looks | 1 color scheme | 5 themes × light/dark, optional visitor theme picker |
| Media | Images and autoplay video | Images, lazy YouTube/Vimeo/file video, downloadable CV |
| SEO | Basic metadata; social image loaded the avatar from the owner's live domain | Canonical URLs, JSON-LD, sitemap, robots.txt, manifest, favicon and OG images built from config |
| Speed | Content hidden until JavaScript loaded; two canvas animations | CSS-only animations; content shows without JavaScript |
| Accessibility | Icon buttons without names, small tap targets, no reduced-motion support | Labelled buttons, skip link, 40px+ tap targets, reduced-motion support |
| Reliability | Contact section crashed if the X link was removed; blog crash without posts | Every section handles missing data; blog can be turned off |
| Tests | None | Lint, typecheck, unit tests, and browser tests (accessibility scan, broken links, phone layout) on both the Vercel-style and GitHub Pages builds in CI |

Lighthouse (mobile, run locally on the same machine): **Performance 73 → 92, Accessibility 82 → 100, Best Practices 96 → 100, SEO 100 → 100.**

Open issues from the original repo that this version addresses: broken LICENSE link (#19), unused icons (#21), unused `location` fields (#23), work links not used (#22), inconsistent new-tab behaviour for social links (#26), crash without a blog (#4), missing environment variable docs (#30), and optional Google Analytics (#28).

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/create4chris-source/portfolio my-portfolio
cd my-portfolio
corepack enable      # gives you the right pnpm version
pnpm install
pnpm dev             # open http://localhost:3000
```

Other commands:

| Command | What it does |
| --- | --- |
| `pnpm build` | Production build |
| `pnpm build:static` | Plain HTML files in `out/` (for GitHub Pages or any static host) |
| `pnpm lint` | Check code style |
| `pnpm typecheck` | Check types (catches typos in your config) |
| `pnpm test` | Run the automated tests |
| `pnpm check` | Lint, typecheck, tests and build in one go |
| `pnpm test:e2e` | Browser tests at phone and desktop sizes: the config builder, an accessibility scan of every page, and broken-link checks. Run `pnpm build` first. To test the GitHub Pages version: `pnpm build:static`, then `E2E_STATIC=1 pnpm test:e2e` |

## Project layout

```
portfolio.config.ts     ← edit this
public/samples/         ← sample pictures
public/                 ← your photos, videos, CV
content/                ← blog posts (optional)
src/presets/            ← the three sample presets
src/components/         ← page sections (no need to touch)
src/app/globals.css     ← color themes
src/app/builder/        ← the /builder form page
src/lib/builder/        ← turns the form into portfolio.config.ts (and reads it back)
e2e/                    ← browser tests (builder, accessibility, links)
```

## Credits and license

- Based on [dillionverma/portfolio](https://github.com/dillionverma/portfolio) by Dillion Verma, MIT license.
- Built with [Next.js](https://nextjs.org), [Tailwind CSS](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) patterns, [Lucide](https://lucide.dev) and [Simple Icons](https://simpleicons.org).
- Sample videos in the Video Creator preset are *Big Buck Bunny* and *Sintel* by the Blender Foundation (CC BY 3.0).

Released under the [MIT License](./LICENSE). Copyright (c) 2024 Dillion Verma, copyright (c) 2026 Christian Ekong.
