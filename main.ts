import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Boost-X entry: validate POSTS.json, then copy it byte-for-byte to the
// output directory. The house reads POSTS.json from the repository and
// the posts themselves from X; this program runs cleanly twice and
// writes identical bytes both times.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const parsed: unknown = JSON.parse(readFileSync(source, "utf8"));

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error('POSTS.json must be an object like {"posts": [...]}.');
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts)) throw new Error("POSTS.json posts must be a list.");
if (posts.length < 1 || posts.length > 4) {
  throw new Error("Between 1 and 4 posts may be listed.");
}
const pattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15}|i\/web)\/status\/\d+([?#].*)?$/;
const ids = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`Not an X post address: ${String(post)}`);
  }
  const id = post.match(/\/status\/(\d+)/)?.[1];
  if (id && ids.has(id)) throw new Error(`Post listed twice: ${id}`);
  if (id) ids.add(id);
}

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(dir, { recursive: true });
copyFileSync(source, join(dir, "POSTS.json"));
