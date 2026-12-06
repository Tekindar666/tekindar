import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { readBlog } from "./blog-files";

const info = { title: "Title", date: "2026-10-19", description: "Description" };

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), "portfolio-blog-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function write(path: string, content: string) {
    writeFileSync(join(root, path), content);
  }
  function post(slug: string, content = "## Heading", metadata: unknown = info) {
    mkdirSync(join(root, slug, "assets"), { recursive: true });
    write(`${slug}/content.md`, content);
    write(`${slug}/info.json`, JSON.stringify(metadata));
  }
  return { root, write, post };
}

test("discovers disk posts and supports an empty catalog", (t) => {
  const { root, post } = fixture(t);
  assert.deepEqual(readBlog(root).posts, []);
  assert.deepEqual(readBlog(join(root, "missing")).posts, []);
  post("older", "Old content", { ...info, date: "2025-01-01" });
  post("newer");
  const blog = readBlog(root);
  assert.deepEqual(blog.posts.map(({ slug }) => slug), ["newer", "older"]);
  assert.equal(blog.loadPostContent("older"), "Old content");
  assert.equal(blog.findPost("newer")?.title, info.title);
});

test("validates pairs and JSON from disk", (t) => {
  const { root, post, write } = fixture(t);
  post("post");
  rmSync(join(root, "post/content.md"));
  assert.throws(() => readBlog(root), /missing content.md/);
  write("post/content.md", "Content");
  rmSync(join(root, "post/info.json"));
  assert.throws(() => readBlog(root), /missing or invalid info.json/);
  write("post/info.json", "{ broken JSON");
  assert.throws(() => readBlog(root), SyntaxError);
});

test("rewrites local images and preserves all other Markdown", (t) => {
  const { root, post, write } = fixture(t);
  const unchanged = "## Heading\n\n![Public](/images/example.png)\n![Remote](https://example.com/image.png)\n<b>Raw HTML</b>";
  post("post", `${unchanged}\n![One](./assets/one.webp)\n![Two](assets/two.svg)`);
  write("post/assets/one.webp", "webp bytes");
  write("post/assets/two.svg", "<svg></svg>");
  const blog = readBlog(root);
  assert.equal(
    blog.loadPostContent("post"),
    `${unchanged}\n![One](/blog/post/assets/one.webp)\n![Two](/blog/post/assets/two.svg)`,
  );
  assert.deepEqual(new Set(blog.assets), new Set([{ slug: "post", file: "one.webp" }, { slug: "post", file: "two.svg" }]));
  assert.equal(blog.loadAsset("post", "one.webp")?.contentType, "image/webp");
  assert.equal(blog.loadAsset("post", "two.svg")?.contentType, "image/svg+xml");
  assert.equal(new TextDecoder().decode(blog.loadAsset("post", "one.webp")?.data), "webp bytes");
});

test("fails on missing or unsupported local images", (t) => {
  const { root, post, write } = fixture(t);
  post("post", "![Missing](assets/missing.png)");
  assert.throws(() => readBlog(root).loadPostContent("post"), /missing asset assets\/missing.png/);
  write("post/assets/unsupported.txt", "Not an image");
  write("post/content.md", "![Unsupported](./assets/unsupported.txt)");
  assert.throws(() => readBlog(root).loadPostContent("post"), /missing asset assets\/unsupported.txt/);
});

test("never reads unknown posts or assets, including traversal paths", (t) => {
  const { root, post } = fixture(t);
  post("post");
  const blog = readBlog(root);
  for (const slug of ["missing", "../post", "constructor"]) {
    assert.equal(blog.findPost(slug), undefined);
    assert.throws(() => blog.loadPostContent(slug), /Unknown blog post/);
    assert.equal(blog.loadAsset(slug, "image.png"), undefined);
  }
  for (const file of ["missing.png", "../info.json", "..%2Finfo.json", "/etc/passwd"]) {
    assert.equal(blog.loadAsset("post", file), undefined);
  }
});
