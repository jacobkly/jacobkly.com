# CONTENT.md

How the words on jacobkly.com are written, where they come from, and what stays off the site. Every word and number lives in `src/content/site.ts`; pages only arrange it.

## Voice

- First person, plain and short. Facts and numbers over adjectives.
- Full stack, with a lean to the backend: name both ends, and say what changed underneath.
- The page is a summary. The resume and LinkedIn have the details.
- Every line carries a fact a recruiter would use. No filler, no lines about how the site is built.
- No em dashes. Use a comma, a colon, a full stop or "to" ("Sep 2025 to now").
- None of these: "passionate about", "leveraged", "spearheaded", "at the intersection of", "drawn to", "fell hard for". `check:site` fails the build on them, and on em dashes and emoji.
- Use "multi-tenant" once.

## Facts

- **Never invent** a fact, name, quote or number. If it isn't in a source, leave it out and ask Jacob.
- **Every number has a source and a date** (`Metric` in `site.ts`). Sources: the resume, the previous site and each project's own repo.
- **Every counting number has a `spoken` sentence**, which is what a screen reader hears.
- Dates are real: a project starts at its repo's first commit, or at the resume's date where it has one.
- Skills are only terms the resume lists and the work on the page backs up.

## Work

Each bullet is one sentence. It opens with "Built" or "Designed", names the system in bold (the words a recruiter searches for), then says what it does and how. No duties, no team adjectives.

## Projects

- **Order:** newest first by start date, with Klyvi on top as the main product.
- **Home** shows what each recent project is in a sentence or two, with at most two figures and nothing on the stack.
- **`/projects`** shows everything: `detail`, every figure and the stack. Entries with `earlier: true` are left off home and listed there under "Earlier".
- **Project texts are never in first person,** and `detail` keeps only what matters: the system, the scale, the result. Leave out what any site has: sign-in, file checks, where it runs.
- A project without a public link renders its name as plain text.
- `mark` is the project's own logo. A project that has none gets none.
- `status` reads "Live", "In progress" or "Finished".
- Klybite's line says "starting with Washington counties" and doesn't list them, because more are being added. Don't say it covers all of Washington until klybite.com does. King County is named only for the 99.1%, which was measured there.

## Names and privacy

- Jacob's employer, schools and paper are named as they are on the resume. He is a co-author of the paper, not its first author. Nobody else is named.
- Location is "Greater Seattle area". No age, no phone number, no street address.
- The email address lives in `person.email` only.
- **Work:** nothing about an employer that isn't on the resume.
- **SBC South Youth:** describe the software, never the money or the people. No amounts, totals, counts or names. Its picture runs on sample data, with "Sample data" written on it.
- **Set Aflame Ministries:** say only what the ministry says publicly. The project is linked and marked in progress. Its picture is the block print on the first screen, never a photo from the field.
- **Klybite:** its picture is the map on a wide screen (1536 px or more), with the search results on the left and one place open on the right. Narrower windows open the place on the left instead. The pins show all four ratings, A to D. The open place is one with an A, so no business is singled out for a bad rating.
- **Pictures:** strip metadata before a file goes into the repo. Every picture in `site.ts` records its origin.
