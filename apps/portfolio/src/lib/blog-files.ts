import { existsSync, readdirSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { createBlogCatalog } from "./blog-catalog";

const imageTypes: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
};

export function readBlog(directory: string) {
  const folders = (existsSync(directory) ? readdirSync(directory, { withFileTypes: true }) : [])
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  const metadata = Object.fromEntries(
    folders
      .filter((slug) => existsSync(join(directory, slug, "info.json")))
      .map((slug) => [
        slug,
        JSON.parse(readFileSync(join(directory, slug, "info.json"), "utf8")) as unknown,
      ]),
  );
  const posts = createBlogCatalog(
    metadata,
    folders.filter((slug) => existsSync(join(directory, slug, "content.md"))),
  );
  const assets = posts.flatMap(({ slug }) => {
    const assetDirectory = join(directory, slug, "assets");
    if (!existsSync(assetDirectory)) return [];
    return readdirSync(assetDirectory, { withFileTypes: true })
      .filter((entry) => entry.isFile() && Object.hasOwn(imageTypes, extname(entry.name)))
      .map((entry) => ({ slug, file: entry.name }));
  });

  function findPost(slug: string) {
    return posts.find((post) => post.slug === slug);
  }

  function loadPostContent(slug: string) {
    if (!findPost(slug)) throw new Error(`Unknown blog post "${slug}"`);
    const markdown = readFileSync(join(directory, slug, "content.md"), "utf8");
    return markdown.replace(
      /(!\[[^\]]*\]\()(?:\.\/)?(assets\/[^\s)]+)(\))/g,
      (_, opening: string, path: string, closing: string) => {
        const asset = assets.find(
          (entry) => entry.slug === slug && `assets/${entry.file}` === path,
        );
        if (!asset) throw new Error(`Blog post "${slug}": missing asset ${path}`);
        return `${opening}/blog/${slug}/assets/${encodeURIComponent(asset.file)}${closing}`;
      },
    );
  }

  function loadAsset(slug: string, file: string) {
    if (!assets.some((asset) => asset.slug === slug && asset.file === file)) return undefined;
    return {
      data: new Uint8Array(readFileSync(join(directory, slug, "assets", file))),
      contentType: imageTypes[extname(file)],
    };
  }

  return { posts, findPost, loadPostContent, assets, loadAsset };
}
