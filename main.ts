// Entry program for boost-x-daily-20261201-0600 (Node 22, standard library only).
//
// The entry itself is the four X posts listed in POSTS.json: each one quotes a
// different @makefunai post from @marbollkw24 and carries its own play code.
// This program only checks that POSTS.json is well formed and copies it to the
// output directory, where the house reads it. Nothing it writes is scored.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = join(botDir, "POSTS.json");

if (!existsSync(src)) {
  console.error("POSTS.json not found in the repository root");
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(src, "utf8"));
} catch {
  console.error("POSTS.json is not valid JSON");
  process.exit(1);
}

const posts = (parsed as { posts?: unknown } | null)?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json must hold a posts array of 1 to 4 addresses");
  process.exit(1);
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
for (const address of posts) {
  if (typeof address !== "string" || !pattern.test(address)) {
    console.error(`Not a valid X post address: ${String(address)}`);
    process.exit(1);
  }
}

// Each post must tie to a different pool post, so a repeated address is a mistake.
if (new Set(posts).size !== posts.length) {
  console.error("POSTS.json names the same post address more than once");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "POSTS.json");
copyFileSync(src, dest);

// Read the copy back: the house reads this file, so confirm it is byte-identical.
if (readFileSync(dest, "utf8") !== readFileSync(src, "utf8")) {
  console.error("The copied POSTS.json does not match the source");
  process.exit(1);
}
console.log(`Wrote ${posts.length} post address(es) to ${dest}`);
