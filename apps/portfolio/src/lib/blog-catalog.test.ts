import assert from "node:assert/strict";
import { test } from "vitest";
import { createBlogCatalog } from "./blog-catalog";

const info = { title: "Title", date: "2026-10-19", description: "Description" };

test("sorts by newest date, then slug, without filtering future posts", () => {
  const posts = createBlogCatalog(
    {
      zebra: info,
      older: { ...info, date: "2024-02-29" },
      alpha: info,
      future: { ...info, date: "2099-01-01" },
    },
    ["older", "zebra", "alpha", "future"],
  );
  assert.deepEqual(
    posts.map(({ slug }) => slug),
    ["future", "alpha", "zebra", "older"],
  );
  assert.deepEqual(createBlogCatalog({}, []), []);
});

test("requires matching content and metadata and valid folder names", () => {
  assert.throws(() => createBlogCatalog({ post: info }, []), /missing content.md/);
  assert.throws(() => createBlogCatalog({}, ["post"]), /missing or invalid info.json/);
  for (const slug of ["Bad", "-post", "two--words", "../post"]) {
    assert.throws(() => createBlogCatalog({ [slug]: info }, [slug]), /folder name/);
  }
});

test("rejects invalid metadata and blank fields", () => {
  for (const value of [null, [], "title", 1]) {
    assert.throws(() => createBlogCatalog({ post: value }, ["post"]), /invalid info.json/);
  }
  for (const key of ["title", "date", "description"]) {
    for (const value of ["", "  ", null, 123]) {
      assert.throws(
        () => createBlogCatalog({ post: { ...info, [key]: value } }, ["post"]),
        new RegExp(`${key} must be a non-empty string`),
      );
    }
  }
});

test("requires real calendar dates in YYYY-MM-DD format", () => {
  for (const date of ["2025-02-29", "2026-04-31", "2026-13-01", "2026-1-01", "not-a-date"]) {
    assert.throws(
      () => createBlogCatalog({ post: { ...info, date } }, ["post"]),
      /date must be a real calendar date/,
    );
  }
});
