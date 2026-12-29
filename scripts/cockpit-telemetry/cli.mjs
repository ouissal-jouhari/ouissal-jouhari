#!/usr/bin/env node
// Usage: node scripts/cockpit-telemetry/cli.mjs <github_user> <output.svg[?header=false]>
import fs from "node:fs";
import path from "node:path";
import { getStats } from "./stats.mjs";
import { buildSvg } from "./render.mjs";

const [user, ...outputs] = process.argv.slice(2).flatMap((a) => a.split("\n")).map((a) => a.trim()).filter(Boolean);
if (!user || !outputs.length) {
  console.error("Usage: node scripts/cockpit-telemetry/cli.mjs <github_user> <output.svg[?header=false]>");
  process.exit(1);
}

let stats;
try {
  stats = process.env.COCKPIT_TELEMETRY_STATS
    ? JSON.parse(fs.readFileSync(process.env.COCKPIT_TELEMETRY_STATS, "utf8"))
    : await getStats(user, process.env.GITHUB_TOKEN, {
        timeZone: process.env.COCKPIT_TELEMETRY_TZ || "Africa/Casablanca",
        displayName: process.env.COCKPIT_DISPLAY_NAME || "OUISSAL JOUHARI",
      });
} catch (e) {
  console.error(`Error: ${e.message}`);
  process.exit(1);
}

console.log(`${stats.login}: ${stats.contributions} contributions, ${stats.repoCount} repos, ${stats.languages.length} languages, streak=${stats.streaks.current}d (best ${stats.streaks.best}d)`);

for (const out of outputs) {
  const [file, query = ""] = out.split("?");
  const header = (new URLSearchParams(query).get("header") || process.env.COCKPIT_TELEMETRY_HEADER || "true").trim() !== "false";
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, buildSvg(stats, { header }));
  console.log(`wrote ${file}${header ? "" : " (no header)"}`);
}
