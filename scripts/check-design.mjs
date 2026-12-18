// Scans the built pages for generic UI patterns with Impeccable's detector.
// Runs after astro build, on the HTML in dist/. Offline: no update check,
// no telemetry. Exits non-zero when Impeccable finds anything.
// Usage: node scripts/check-design.mjs

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cli = join(root, "node_modules/impeccable/cli/bin/cli.js");
const targets = ["dist/index.html", "dist/projects/index.html", "dist/404.html"];

for (const t of targets) {
  if (!existsSync(join(root, t))) {
    console.error(`check:design: ${t} is missing. Run astro build first.`);
    process.exit(1);
  }
}

const run = spawnSync(process.execPath, [cli, "detect", ...targets], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, IMPECCABLE_OFFLINE: "1", DO_NOT_TRACK: "1" },
});

if (run.status === 0) {
  console.log(`check:design: no anti-patterns in ${targets.join(", ")}`);
}
process.exit(run.status ?? 1);
