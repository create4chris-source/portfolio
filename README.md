<div align="center">

# Portfolio Template

A free, open-source portfolio site you can make your own by editing **one file**.
Pick a preset, pick a color, add your details, deploy. No coding needed.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fcreate4chris-source%2Fportfolio&project-name=my-portfolio&repository-name=my-portfolio)

**[Live demo](https://portfolio-template-demo-one.vercel.app)** · [Developer](https://portfolio-template-demo-one.vercel.app/presets/developer) · [Designer](https://portfolio-template-demo-one.vercel.app/presets/designer) · [Video Creator](https://portfolio-template-demo-one.vercel.app/presets/video-creator)

If the Vercel link doesn't open on your network, try the copy on GitHub Pages: **[create4chris-source.github.io/portfolio](https://create4chris-source.github.io/portfolio/)**

## [Make your portfolio →](https://create4chris-source.github.io/portfolio/builder/)

Pick a template, fill in a form, and follow the links it gives you. No code, no cost, and it works on a phone.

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

## Make your own, from scratch

You need about ten minutes, an email address, and these two websites:

- **The form:** [create4chris-source.github.io/portfolio/builder](https://create4chris-source.github.io/portfolio/builder/)
- **GitHub:** [github.com](https://github.com/signup), which stores your site and puts it online for free

### 1. Fill in the form

1. Open [the form](https://create4chris-source.github.io/portfolio/builder/) and pick a template and a color.
2. Tap **Next** and replace the made-up details with yours: name, photo, a few words about you, your projects. **Preview** shows how it looks.
3. On the last step, tap **Remove all sample content** if it's there.

What you type is saved in that browser, so you can stop and come back.

### 2. Put it online

The last step of the form has a button for each of these. Type your GitHub username there first, so the buttons open the right pages.

1. **Make a free GitHub account**, if you don't have one.
2. **Create my copy.** Check that it says **Public**, then tap **Create repository**.
3. **Open the Pages settings.** Set **Source** to **GitHub Actions**.
4. **Upload your pictures.** Save them from the form, then pick them on the upload page and tap **Commit changes**. This step only appears if you added a picture or a CV.
5. **Paste in your details.** Tap **Copy my details**, then **Open my file**. Select everything in the file, paste, and tap **Commit changes**.
6. **Open your site.** After about three minutes it's at `https://<your-username>.github.io`.

### Change something later

Open the form again on the same device, edit, and repeat the paste step. On another device, copy your `portfolio.config.ts` from GitHub first and load it in step 1 of the form under **Continue from a file you already have**.

### If something goes wrong

| What you see | What to do |
| --- | --- |
| A link opens the GitHub app | Hold the link down and open it in a new browser tab. The app can't do these steps. |
| "404" at your address | Wait three minutes. Then check that **Settings → Pages → Source** says **GitHub Actions**, and look for a green tick under **Actions**. If the last run did nothing, open **GitHub Pages** there and tap **Run workflow**. |
| A red cross under **Actions** | Part of the file is missing. Copy your details from the form and paste them over the whole file again. |
| Your photo doesn't show | It has to be in the `public` folder, with exactly the name the form gave it. |

### Prefer Vercel, or editing by hand?

The **Deploy with Vercel** button at the top copies the template and puts it online in one go. You can use the form with it too: type your repository's name under step 2 of the last page, and skip the Pages step.

Everything on your page comes from [`portfolio.config.ts`](./portfolio.config.ts), and every setting has a comment. Edit it directly if you like. Pictures and your CV go in the `public` folder: `avatar: "/me.jpg"` means `public/me.jpg`.

### Pick a preset and theme

```ts
preset: "designer",   // "developer" | "designer" | "videoCreator"
site: {
  theme: "orchid",    // "mono" | "ocean" | "forest" | "sunset" | "orchid"
  colorMode: "system" // "light" | "dark" | "system"
}
```

Any section you have not written yourself shows the preset's sample content. While sample text is left anywhere on the page, even one fake quote, a "Sample content" note at the bottom says which sections still have it. The form can remove all of it with one tap.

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
2. Edit any file and commit, or open the **Actions** tab, pick **GitHub Pages** and press **Run workflow**.

Name the repo `<your-username>.github.io` and your site gets the short address `https://<your-username>.github.io/`.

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
e2e/                    ← browser tests (the form, accessibility, links)
```

## Credits and license

- Based on [dillionverma/portfolio](https://github.com/dillionverma/portfolio) by Dillion Verma, MIT license.
- Built with [Next.js](https://nextjs.org), [Tailwind CSS](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) patterns, [Lucide](https://lucide.dev) and [Simple Icons](https://simpleicons.org).
- Sample videos in the Video Creator preset are *Big Buck Bunny* and *Sintel* by the Blender Foundation (CC BY 3.0).

Released under the [MIT License](./LICENSE). Copyright (c) 2024 Dillion Verma, copyright (c) 2026 Christian Ekong.
