# DESIGN.md

The design of jacobkly.com: a name in heavy type, one column of plain text, black and white in effect, dark by default. This file says what the style is, where it came from and which file makes each part, so the site could be rebuilt from it alone.

## How it was chosen

Five directions were built as full home pages from the same copy, then compared in the browser:

- **Clock:** a classic serif portfolio that knows the time in Seattle.
- **Sky:** the page is one day, and the light changes from dawn to night as you scroll.
- **Surface:** the page goes down, from what people see to what runs underneath.
- **Record:** a dense, dated record in navy, with a fixed column on the left.
- **Plain:** the previous site's sections, set plainly in one column.

Plain won because it is the simplest and reads the fastest. The others each added an idea between the reader and the work.

**The one question** every later decision is checked against: would it still work printed in black ink on plain paper? Anything that needs a colour, a picture or motion to make sense stays out.

## The idea

- **In one line:** the record, set well. Real work in order of importance, with real dates and no metaphor.
- **Proof over adjectives:** what was built, then the figure that shows it.
- **Audience:** recruiters and hiring managers for full stack and backend roles.
- **Main action:** open the resume or send an email. Both are on the first screen of every page.

## References

| Reference | What it gave |
| --- | --- |
| The previous jacobkly.com | The sections and their order. |
| paco.me | One text size; hierarchy from weight and grey alone. |
| emilkowal.ski | Lists of a name and a grey line under it, nothing else. |
| Valentina Pastushenko's portfolio | One font, very few sizes, three colours. |
| bell.bz | A heavy name over a large, plain body. |
| foundersfund.com | One bold statement, few words. |
| stripe.com, oxide.computer | A lead in two tones: the first sentence in ink, the rest in grey. |
| rsms.me, rauno.me, fontwerk.com, thrivecap.com | One orange mark, only on things you can act on. |
| shadcn.com | Figures as short lines of their own. |
| juntindustries.com | Plain text links, no buttons. |

## Fixed inputs

- **Palette in words:** near-black with pale ink and one grey, and one orange. Light is the same turned over. The only other colours are inside the projects' own logos.
- **Contrast:** text 4.5:1, focus rings and graphics 3:1 (WCAG AA). `scripts/check-contrast.mjs` fails the build otherwise.
- **Shape:** square corners everywhere.
- **Type:** Libre Franklin (SIL OFL), self-hosted as one variable file. At most four font files on first load.
- **Breakpoints:** composed at 375 px first, then 768, 1024, 1440 and 2560 px.
- **Budget:** Lighthouse 95 or more on mobile, largest paint under 2.5 s, JavaScript under 100 KB as transferred.

## Tokens

`src/styles/tokens.css` holds every raw value. Nothing outside it does.

| Tokens | What they're for |
| --- | --- |
| `--bg`, `--fg`, `--fg-muted` | The three colours: ground, ink, and grey for everything second. |
| `--line-color` | The hairline between sections. Decoration, never the only cue. |
| `--accent`, `--ring` | The orange: an underline or icon that is pointed at, and the focus ring. |
| `--step-name`, `--step-1`, `--step-0`, `--step--1` | The four sizes: the name, the lead and entry titles, body, the footer. |
| `--weight-regular`, `--weight-bold`, `--weight-name` | 400, 700, and 800 for the name alone. |
| `--measure`, `--measure-lead`, `--page-max`, `--label-col` | Line lengths, the page's width, the column of section names. |
| `--space-1` to `--space-8`, `--gutter`, `--section-gap` | Space. The section gap is capped, so no section starts in a void. |
| `--icon`, `--tap`, `--tap-pull` | Icons in a 44 px target, pulled back so the drawing lines up with the text. |
| `--klyvi`, `--klyvi-ink`, `--set-aflame` | The logos' own colours. Used nowhere but inside them. |
| `--mark`, `--mark-gap`, `--mark-drop` | A project's logo beside its name: height, distance and drop, in em, so it follows the title. |
| `--dur-*`, `--stagger`, `--rise`, `--ease-out` | Motion. |

| Theme | Ground | Ink | Grey | Hairline | Ink on ground | Grey on ground | Orange on ground |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Dark (default) | `#0f0f0f` | `#ededeb` | `#8e8e8b` | `#262626` | 16.35 | 5.83 | 5.25 |
| Light | `#fbfbfa` | `#111111` | `#646464` | `#e3e3e0` | 18.24 | 5.72 | 3.52 |

Rules:

- Pages and components use the role names (`--fg`), never the raw ones (`--dark-ink`).
- The orange (`#f24a00`) is never text: on light it reaches 3.5:1, enough for a graphic and not for words.
- A new colour pair goes into `scripts/check-contrast.mjs` before it is used.
- Dark needs no attribute, so it is also the page without JavaScript. Light reassigns the roles under `data-theme="light"`.

## Layout

- **Hero** (`index.astro`): the name, the lead in two tones, and four links as icons. On phones the icons are a row under the lead; from 768 px a column down the right edge, as tall as the text beside it. From 1100 px an icon's word shows beside it when it is pointed at or focused.
- **Sections** (`.section` in `base.css`): a hairline, the section's name, then its entries. From 1024 px the name sits in a column on the left.
- **Entries** (`.entry`): a bold title, a grey line of where and when, then the text. The same for a job, a project and a school.
- **Figures** (`Figures.astro`): short lines under the sentence they prove, the number in bold. A number never parts from its unit.
- **Projects** (`Project.astro`): home shows the line and at most two figures. `full`, used on `/projects`, adds how it is built, every figure and the stack in one grey line. Earlier work is set smaller. A project with a logo shows it after its name (`ProjectMark.astro`), so every name still starts on the same edge and one without a logo leaves no hole.
- **Other pages** (`PageTop.astro`): a bar with the name, the resume and email, then the page's title set like the name on home.
- **Links:** underlined in grey. Pointed at, the line turns orange and thickens. Another site, a project or the resume opens in a new tab; the site's own pages and email open in place. `check:site` fails a link to another site without it.
- **Ultrawide:** from 2000 px everything grows by a quarter.

## Finding your way

- A skip link comes first on every page (`Base.astro`).
- The name in the top bar and in the footer leads home from every other page.
- Home ends its projects with a link to all of them. Home and `/projects` both end with how to get in touch (`Contact.astro`).
- The theme button (`ThemeToggle.astro`) is in the top right corner. Its icon shows what a press gives: a sun in the dark, a moon in the light. The choice is kept in localStorage `color-theme`.

## Panels

None. Nothing on the site opens over the page.

## Motion

GSAP, started only through `startMotion()` in `src/scripts/motion.ts`. The finished page comes first: without JavaScript, or with `?still`, every word is in place, and motion starts from that state. It plays for everyone, whatever the system setting.

- **On load:** the name rises out of its line once, word by word, and the lead and the icons fade up just after it.
- **Figures** (`Count.astro`): a number counts from its old value to the real one as soon as all of it is on screen, in 0.8 s. It starts that early so nobody stops scrolling on a "0%". Screen readers get a plain sentence instead.
- **Projects** (`preview.ts`, `Preview.astro`): over a project's name, its picture appears above and to the right of the cursor and trails it, or below when there's more room there. It stays inside the window. Keyboard focus shows it beside the name, and Escape or leaving the tab puts it away. Touch screens never show or load it.
- **Hover:** underlines and icons turn orange.

Nothing else moves. No smooth-scroll library, no parallax, no fade per section.

## Loading

- Links are prefetched as they scroll into view, so the next page opens at once. There is no page transition and no loader, because nothing takes long enough to need one.
- The page doesn't move when the font arrives: `Franklin Fallback` in `tokens.css` sizes the local font to match.
- The styles are inlined in each page. The hover pictures load once the projects are about a screen away, and only where there is a mouse.

## Imagery

- No pictures in the page itself. A project's picture shows only while its name is pointed at or focused.
- The hover pictures are in `src/previews/`: WebP, 960 by 600, shown 28rem (448 px) wide, filling the frame with no bars. `site.ts` imports them, so each one's address changes when the picture does and no cache can show an old one. Don't put them in `public/`, where the address stays the same. A clear screen reads better at that size than a busy one. Their origin is recorded in `site.ts`.
- The projects' logos are in `src/marks/`: their own drawings, in their own colours, for a little colour in a black and white list. Klyvi's is a purple tile and Set Aflame's an orange flame. Klybite's and SBC South Youth's are black and white, so they follow the text through `currentColor`.
- The icons are inline SVG in `Icon.astro`: solid, square corners, one 24 px grid. GitHub and LinkedIn use their own marks.
- The site's icon is `public/favicon.svg`: a J and a K sharing one upright, pale ink on the dark ground. Its edges sit on whole pixels at 16 px. `favicon.ico` holds it at 16, 32 and 48 px for older browsers, and `apple-touch-icon.png` at 180 px with more room around it, because phones round the corners. Change all three together.
- The share image, `public/og.png`, is drawn by `scripts/share-image.mjs` from the tokens and the site's own words.
- No portrait, no stock photos, no generated pictures. Metadata is stripped before a file goes into the repo.

## Known compromises

- **No way to stop the motion** for someone whose system asks for less. Each movement is short, plays once and ends in under two seconds, within WCAG 2.2.2.
- **The motion library** is about 48 KB as transferred, most of the site's JavaScript. Uncompressed it is over 100 KB.
- **At 320 px,** "Sized for 2,500 sites" and UHealth's 92% each wrap their line once while counting. Keeping room for them would leave a gap in the sentence, which is worse.
- **The fallback font is close, not exact.** The first screen holds still when the real one arrives; sections further down move 10 to 16 px, off screen.

## Tried and dropped

- **A time-of-day story,** with a clock or a changing sky. It put an invented schedule on real work.
- **Serif display with italic accents, and mono labels.** They read as decoration, and as generated.
- **An empty first screen and loose section gaps.** The work has to start on the first screen.
- **A navy theme, and a dim one.** Near-black was plainer.
- **A fixed side column with section links.** The page is short enough to scroll.
- **Numbered rows and sections, an architecture drawing and a status list.** Too many parts for a page meant to be read in half a minute.
- **Bars drawn to scale for the figures.** The numbers say it alone.
- **A timeline.** Every entry already carries its dates.
- **A portrait.** LinkedIn has one.
- **Text links in the hero.** They left the right side empty; the icon column fills it.
- **An animations switch, and a note on how the site is hosted.** Neither helps someone reading about the work.
- **A large screenshot of Klyvi in the page.** It gave one project more room than the work. The hover picture is enough.
- **Two and three sentence bullets for each system.** The resume has the detail.
- **Other icons for the site:** a j with an orange dot, a J in four blocks, a fir tree and Mount Rainier. The initials say whose site it is, and read best at tab size.
- **The projects' logos in one colour.** Even, but the list lost the bit of colour that makes each project its own.
- **Keeping room for every counting number.** In a sentence the room shows as a gap. Only a number that ends its line keeps it.

## Banned patterns

1. Inter, or any single default sans, as the only typeface.
2. Purple-to-blue gradients.
3. A centered hero with a pill badge above the headline and two buttons below it.
4. Rows of identical rounded cards, such as three or six feature cards in a grid.
5. Glassmorphism: frosted, translucent panels.
6. The same fade-up animation on every section.
7. Decorative parallax on everything.
8. Vague headlines that could belong to any organization ("Empowering change", "Making a difference").
9. Invented or unsourced numbers.
10. Stock-photo people.
11. Emoji or generic icon sets used as decoration.
12. The "second wave" defaults that replace the first: cream and terracotta, near-black with one neon accent, broadsheet hairlines, and all-caps eyebrow labels on every section.

Also banned here:

- Rounded, bubbly or cartoony shapes.
- Tag-pill clouds of technologies, logo marquees, skill bars. Name the stack in one line of text.
- Italics for emphasis or display, numbered section labels, mono for labels or numbers, a small label above each heading.
- Any invented framing, and any line without a use: local time, status lines, filler.
- Terminal cosplay, typing rotators, orbs and blobs.
- Geist, Satoshi, Clash Display, Space Grotesk, Instrument Serif and Bricolage Grotesque.
- Fonts, corners or navigation that change between pages.

On number 11: the site's icons are links, not decoration, and each one has its word. The logos beside the projects are the projects' own, never picked from a set.
