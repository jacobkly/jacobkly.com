// The launch check. Reads every page in dist/ after astro build and fails on
// anything that must not go live: a TODO, sample content, a banned phrase, an em
// dash, a link to nowhere, a page search engines can't read right.
// Usage: node scripts/check-site.mjs

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative, sep } from "node:path";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const SITE = "https://jacobkly.com";
/** Never in the site's words (CONTENT.md). */
const BANNED = ["passionate about", "leveraged", "spearheaded", "at the intersection of", "drawn to", "fell hard for"];

const problems = [];
const fail = (page, what) => problems.push(`${page}: ${what}`);

const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => relative(dist, join(f.parentPath, f.name)).split(sep).join("/"));
const pages = files.filter((f) => f.endsWith(".html"));
if (!pages.includes("index.html")) fail("dist", "no home page. Run astro build first");

/** "projects/index.html" is served at "/projects/". */
const address = (file) => "/" + file.replace(/(^|\/)index\.html$/, "$1");
const served = new Set(files.flatMap((f) => [`/${f}`, address(f)]));

const decode = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&mdash;/g, "\u2014").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const meta = (html, name) => {
  const tag = html.match(new RegExp(`<meta (?:name|property)="${name}"[^>]*>`))?.[0];
  return tag && decode(tag.match(/content="([^"]*)"/)?.[1] ?? "");
};

const ids = new Map(pages.map((p) => [address(p), new Set([...readFileSync(join(dist, p), "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const seen = { title: new Map(), description: new Map() };
const indexable = [];

for (const file of pages) {
  const page = address(file);
  const html = readFileSync(join(dist, file), "utf8");
  // What people read: the text, and the words in attributes that get read out or shared.
  const body = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ");
  const words = decode([body.replace(/<[^>]+>/g, " "), ...[...body.matchAll(/\s(?:alt|title|content|aria-label)="([^"]*)"/g)].map((m) => m[1])].join(" "));

  if (/\bTODO\b/.test(words)) fail(page, "a TODO is still on the page");
  if (/\bsample\b/i.test(words)) fail(page, "sample content is still on the page");
  if (/\blorem\b/i.test(words)) fail(page, "placeholder text");
  if (words.includes("\u2014")) fail(page, "an em dash");
  if (/\p{Extended_Pictographic}/u.test(words.replace(/[\u00a9\u00ae]/g, ""))) fail(page, "an emoji");
  for (const b of BANNED) if (words.toLowerCase().includes(b)) fail(page, `"${b}"`);
  if ((body.match(/<h1\b/g) ?? []).length !== 1) fail(page, "needs exactly one h1");

  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const description = meta(html, "description") ?? "";
  for (const [kind, value] of Object.entries({ title, description })) {
    if (!value) fail(page, `no ${kind}`);
    else if (seen[kind].has(value)) fail(page, `same ${kind} as ${seen[kind].get(value)}`);
    seen[kind].set(value, page);
  }
  if (description.length > 160) fail(page, `description is ${description.length} characters, search results cut at about 160`);

  const hidden = (meta(html, "robots") ?? "").includes("noindex");
  if (hidden !== (file === "404.html")) fail(page, hidden ? "noindex is still on" : "the 404 page needs noindex");
  if (!hidden) {
    indexable.push(SITE + page);
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    if (canonical !== SITE + page) fail(page, `canonical is ${canonical}`);
  }

  const share = meta(html, "og:image");
  const image = share?.startsWith(SITE) && join(dist, share.slice(SITE.length));
  if (!image || !existsSync(image)) fail(page, `share image ${share} is missing`);
  else {
    const png = readFileSync(image);
    const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];
    if (w !== 1200 || h !== 630) fail(page, `share image is ${w}x${h}, not 1200x630`);
  }

  for (const [tag, href] of body.matchAll(/<a\s[^>]*?href="(https?:[^"]*)"[^>]*>/g))
    if (!tag.includes('target="_blank"')) fail(page, `${href} should open in a new tab`);

  for (const [, raw] of body.matchAll(/\s(?:href|src|data-preview)="([^"]*)"/g)) {
    const link = decode(raw);
    if (/^(https?:|mailto:|data:)/.test(link)) continue;
    const { pathname, hash } = new URL(link, SITE + page);
    if (!served.has(pathname)) fail(page, `${link} goes nowhere`);
    else if (hash && !ids.get(pathname)?.has(hash.slice(1))) fail(page, `no ${hash} on ${pathname}`);
  }
}

const sitemap = existsSync(join(dist, "sitemap.xml")) ? readFileSync(join(dist, "sitemap.xml"), "utf8") : "";
const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
for (const u of indexable) if (!listed.includes(u)) fail("sitemap.xml", `${u} is missing`);
for (const u of listed) if (!indexable.includes(u)) fail("sitemap.xml", `${u} is not a page`);
for (const f of ["robots.txt", "resume.pdf", "favicon.ico", "favicon.svg", "apple-touch-icon.png"]) if (!files.includes(f)) fail("dist", `${f} is missing`);
for (const f of files) if (/(^|\/)\.env|page-check\.js$|\.map$/.test(f)) fail("dist", `${f} must not be published`);

if (problems.length) {
  for (const p of problems) console.error(`FAIL ${p}`);
  console.error(`check:site: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`check:site: ${pages.length} pages ready (${pages.map(address).join(", ")})`);
