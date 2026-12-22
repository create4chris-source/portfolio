# Portfolio template

A portfolio site that people make their own by editing one file, `portfolio.config.ts`, or with the form at `/builder`. Next.js 16 (App Router), React 19, Tailwind 4, TypeScript. `README.md` is the user guide.

## The owner works from a phone

- Sessions run in the cloud and are read on a small screen. Keep replies short. Never ask the owner to run a terminal command or open localhost.
- Show visual changes as screenshots at 360px wide, in light and dark.
- Many people who use the template are also on a phone, and have never coded. Every step in the form and the guide must work there.

## Commands

| Task | Command |
|---|---|
| Install | `corepack enable && pnpm install --frozen-lockfile` |
| Lint, types, tests and build | `pnpm check` |
| Browser tests (phone and desktop) | `pnpm build && pnpm test:e2e` |
| The same on the GitHub Pages version | `pnpm build:static && E2E_STATIC=1 pnpm test:e2e` |

## Where things are

- `src/presets/`: the five templates. `src/components/designs/`: the animated ones.
- `src/lib/config/types.ts`: every setting. `src/lib/builder/`: turns the form into the config file and reads it back.
- `content/`: blog posts. `e2e/` and `tests/`: browser and unit tests.

## Rules

- **A push to `main` goes live, and other people's copies pull from it** with the "Update template" action. That action replaces `src`, `scripts`, `tests` and `e2e`. It keeps `portfolio.config.ts`, `content/` and their pictures.
- So old config files must keep working. A new setting is optional and has a default. Never rename or remove one.
- A new setting goes in the types, the form, the generator, the parser and a test.
- Both versions must work: the server build and the static export under a subfolder. No feature may need a server without a fallback.
- Sample content must be clearly fake, and the form must be able to remove it.
- Everything must be readable without JavaScript effects and with reduced motion on. Tap targets are at least 40px.
- No secrets or API keys.

## Before saying it is done

Run `pnpm check` and the browser tests, look at the changed screens at 360px, then report what passed and anything you could not check.
