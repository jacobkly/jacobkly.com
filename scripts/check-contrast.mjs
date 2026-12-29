// Checks every allowed text and background pair against WCAG AA.
// A pair that is not listed here is not allowed in the design. Add it here first.
// Usage: node scripts/check-contrast.mjs [--table]

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TEXT = 4.5; // body text
const GRAPHIC = 3; // focus rings, large display type, graphics

/** [foreground, background, kind] per tokens file. */
const pairs = {
  // Dark by default, light is the toggle. In each, ink and muted are the two
  // tones of all text. Signal is never text: only the underline of a link or an
  // icon that is pointed at, and the focus ring. Klyvi's logo is a tile, so its
  // pair is the drawing on the tile.
  "src/styles/tokens.css": [
    ["dark-ink", "dark", "text"],
    ["dark-muted", "dark", "text"],
    ["dark", "dark-ink", "text"],
    ["signal", "dark", "graphic"],
    ["ink", "paper", "text"],
    ["muted", "paper", "text"],
    ["paper", "ink", "text"],
    ["signal", "paper", "graphic"],
    ["klyvi-ink", "klyvi", "graphic"],
    ["set-aflame", "dark", "graphic"],
    ["set-aflame", "paper", "graphic"],
  ],
};

function readTokens(file) {
  const css = readFileSync(join(root, file), "utf8");
  const tokens = {};
  for (const m of css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{3,8})\b/gi)) tokens[m[1]] = m[2];
  return tokens;
}

function channel(v) {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const table = process.argv.includes("--table");
let failed = 0;
const rows = [];

for (const [file, list] of Object.entries(pairs)) {
  const tokens = readTokens(file);
  for (const [fg, bg, kind] of list) {
    if (!tokens[fg] || !tokens[bg]) {
      console.error(`${file}: missing token --${tokens[fg] ? bg : fg}`);
      failed++;
      continue;
    }
    const r = ratio(tokens[fg], tokens[bg]);
    const need = kind === "text" ? TEXT : GRAPHIC;
    const ok = r >= need;
    if (!ok) failed++;
    rows.push({ file: file.split("/").pop(), fg, bg, kind, ratio: r.toFixed(2), need, ok });
  }
}

if (table) {
  console.log("| File | Foreground | Background | Use | Ratio | Needs | Pass |");
  console.log("| --- | --- | --- | --- | --- | --- | --- |");
  for (const r of rows) console.log(`| ${r.file} | ${r.fg} | ${r.bg} | ${r.kind} | ${r.ratio} | ${r.need} | ${r.ok ? "yes" : "NO"} |`);
} else {
  for (const r of rows.filter((x) => !x.ok)) console.error(`FAIL ${r.file}: --${r.fg} on --${r.bg} is ${r.ratio}, needs ${r.need}`);
}

if (failed) {
  console.error(`check:contrast: ${failed} pair(s) fail WCAG AA`);
  process.exit(1);
}
console.log(`check:contrast: ${rows.length} pairs pass WCAG AA`);
