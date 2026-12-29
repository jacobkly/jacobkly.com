# CLAUDE.md

Jacob Klymenko's portfolio, jacobkly.com. Astro, fully static.

**Never push.** A push to `main` goes live, so every push is Jacob's. Commit, then stop. This holds even when a push looks like the next step.

Read these first, every session:

- `.claude/DESIGN.md`: the look, where it came from, which file makes each part, the banned patterns.
- `.claude/CONTENT.md`: voice, facts, privacy.

## Pages

| Address | File |
| --- | --- |
| `/` | `src/pages/index.astro` |
| `/projects/` | `src/pages/projects.astro` |
| any unknown address | `src/pages/404.astro`, the only page with `noindex` |
| `/sitemap.xml` | `src/pages/sitemap.xml.ts` |
| `/resume.pdf`, `/og.png`, `/robots.txt`, the icons | `public/` |

`src/layouts/Base.astro` is the shell of every page: head, theme button, column and footer.

## Commands

```sh
npm run dev              # http://localhost:4000
npm run build            # everything CI runs: the checks below, with astro build in the middle
npm run typecheck        # astro check
npm run check:contrast   # every allowed colour pair against WCAG AA
npm run check:site       # the built pages: links, titles, share image, sitemap, leftovers, banned words
npm run check:design     # Impeccable's design detector on the built pages
npm run preview          # serve dist/ on http://localhost:4001
npm run share-image      # redraw public/og.png after changing the name, the line or the colours
node scripts/check-contrast.mjs --table   # the contrast ratios as a markdown table

# the image, on http://localhost:8099
docker build -t jacobkly-web .
docker run --rm -p 8099:8080 jacobkly-web
```

Add `?still` to any address to see it without motion, and `?theme=light` to see it in light.

For the rules Impeccable can only see in a browser, scan the dev server too: `npx impeccable detect "http://localhost:4000/?still"`, and again with `--viewport 390x844`.

`scripts/page-check.js` is a page checker for the browser console: overflow, spills, one h1, counters that shift their row, dead links, font files, JavaScript size and layout shift. Run it on the built site after a change to layout: `npm run build`, copy it into `dist/`, `npm run preview`, then follow the note at its top. Widths 320, 375, 768, 1024, 1440 and 2560, with and without motion, and once in light. Build again after, because `check:site` refuses a `dist/` that holds it.

## Rules

- **Tokens only.** Every colour, font, size, space, duration and easing lives in `src/styles/tokens.css`. No raw values in pages or components.
- **Colour pairs are listed before they're used.** A new text and background pair goes into `scripts/check-contrast.mjs` first. Text needs 4.5:1, focus rings and graphics 3:1.
- **All copy comes from `src/content/site.ts`.** Every number there has a source and a date. If a fact is missing, leave it out and ask Jacob. Never invent one.
- **The finished page comes first.** Every page reads fully without JavaScript and without motion.
- **Motion starts in one place:** `startMotion()` in `src/scripts/motion.ts`. It plays for everyone, whatever the system setting. `Base.astro` sets `data-motion="pending"` before first paint, which hides `[data-intro]`; a 2.5 s timeout sets it to "off" if the script never runs.
- **Phones first.** Compose at 375 px, then give 768, 1440 and 2560 px their own layouts.
- **Nothing unfinished ships.** No placeholder text, no commented-out code, no working notes in the repo.
- **The docs change with the code,** in the same round.
- **The README stays minimal:** what the site is and how to run it. Nothing in the repo's docs says where or how it's hosted.

## Traps

- **Astro strips whitespace between tags.** Sibling spans merge in the accessible name. Put `{" "}` between them, or `aria-hidden` on the decorative part.
- **Scoped styles don't reach elements made by JavaScript** or inside a child component. Style those with `:global(...)`.
- **Astro scopes styles with an attribute selector**, so `.links > *` outranks a single class and wins even when it comes first. Name the elements instead.
- **GSAP `from()` on a custom property that only has a fallback** tweens 0 to 0 and leaves the element hidden. Use `fromTo()` with an explicit end.
- **A counting number changes width**, so the line around it can wrap mid-count. `<Count trailing>` keeps room after a number that ends its line. In a sentence, let it flow: the room would show as a gap.
- **Fonts swap in, so the fallback has to match.** On Windows, Arial at weight 800 is Arial Black, which is far wider. `tokens.css` holds fallback `@font-face` rules on local fonts with a `size-adjust` per weight band. Measures are in `em`, because `ch` changes when the font swaps.
- **A hidden or background browser page doesn't run `requestAnimationFrame`**, so ScrollTrigger never fires and an `await` on a frame never returns. Judge motion on a visible screen.

## Packages

| Package | Why |
| --- | --- |
| astro | The site. Static output, no JavaScript by default. |
| gsap | The name's entrance, the counters and the picture that follows the cursor. Free licence, about 48 KB gzipped. |
| @fontsource-variable/libre-franklin | The only font, self-hosted. |
| @astrojs/check, typescript | Dev only. `astro check` in the build. |
| impeccable | Dev only. `check:design`, run offline without telemetry. |

A new package needs Jacob's OK and a line here saying why.

## Deploy

A push to `main` goes live. It runs `.github/workflows/image.yml`: `npm ci`, `npm run build`, then the Dockerfile, pushed as `ghcr.io/jacobkly/jacobkly-web` with `:latest` and `:sha-xxxxxxx`. The live site follows `:latest`. The web server's settings are in the Dockerfile. Rollback: run an earlier `:sha-` tag.

## Never

- Open `.env`. It must never reach the image (`.dockerignore` has `.env*`).
- Push.
- Change Cloudflare, GitHub settings or the server. Jacob does those.
- Write to any other repo. Read only.

## Commits

Conventional Commits, one subject line only: a type, a colon, a short lower-case summary. No body, no scope, no attribution lines. Small commits.
