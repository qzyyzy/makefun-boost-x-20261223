// Boost X entry: hands in the four X post addresses listed in POSTS.json.
// Standard library only, no network.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");
const data = JSON.parse(readFileSync(postsPath, "utf8")) as { posts?: unknown };
const posts = Array.isArray(data.posts) ? data.posts : [];

if (posts.length === 0 || posts.length > 4) {
  throw new Error(`POSTS.json must list 1-4 post addresses, found ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post)) {
    throw new Error(`Not an X post address: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  throw new Error("POSTS.json lists a post address twice");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
try {
  if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
  copyFileSync(postsPath, join(outputDir, "POSTS.json"));
  writeFileSync(join(outputDir, "posts.txt"), posts.join("\n") + "\n");
} catch {
  // Outside the grader /output may not be writable; the addresses below
  // are still the entry this program hands in.
}

for (const post of posts) console.log(post);
