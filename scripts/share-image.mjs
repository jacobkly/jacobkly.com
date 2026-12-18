// Draws public/og.png, the picture a shared link shows: the name and the line
// under it, in the site's own colours and font. Not part of the build. Run it
// again after changing the name, the line or the colours, and commit the result.
// Needs Chrome or Edge. Usage: npm run share-image

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public/og.png");
const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!browser) throw new Error("share-image: no Chrome or Edge found. Set CHROME_PATH.");

// The words come from the content file, like everywhere else.
const site = readFileSync(join(root, "src/content/site.ts"), "utf8");
const word = (key) => site.match(new RegExp(`person = \\{[\\s\\S]*?\\b${key}: "([^"]+)"`))[1];
const tokens = readFileSync(join(root, "src/styles/tokens.css"), "utf8");
const font = pathToFileURL(
  join(root, "node_modules/@fontsource-variable/libre-franklin/files/libre-franklin-latin-wght-normal.woff2"),
).href;

// Shown small in a chat or a feed, so the type is far larger than on the site.
const html = `<!doctype html><meta charset="utf-8"><style>${tokens}
@font-face { font-family: "Libre Franklin Variable"; src: url("${font}"); font-weight: 100 900; }
body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 76px 80px;
  display: flex; flex-direction: column; justify-content: space-between;
  background: var(--bg); color: var(--fg); font-family: var(--font-text); }
h1 { margin: 0; font-size: 190px; font-weight: var(--weight-name); line-height: var(--leading-name); letter-spacing: var(--tracking-name); }
p { margin: 0; font-size: 46px; line-height: var(--leading-tight); letter-spacing: var(--tracking-tight); }
span { color: var(--fg-muted); }
</style><h1>${word("name").replace(" ", "<br>")}</h1><p>${word("line")} <span>${word("location")}.</span></p>`;

const dir = mkdtempSync(join(tmpdir(), "share-image-"));
try {
  const page = join(dir, "page.html");
  writeFileSync(page, html);
  const run = spawnSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--allow-file-access-from-files",
    `--user-data-dir=${join(dir, "profile")}`, "--window-size=1200,630", "--virtual-time-budget=3000",
    `--screenshot=${out}`, pathToFileURL(page).href,
  ], { encoding: "utf8" });
  const png = existsSync(out) && readFileSync(out);
  if (!png || png.readUInt32BE(16) !== 1200 || png.readUInt32BE(20) !== 630) throw new Error(`share-image: no 1200x630 picture came out\n${run.stderr}`);
  console.log(`share-image: wrote public/og.png, ${Math.round(png.length / 1024)} KB`);
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
