# Edward Tan — Portfolio

A portfolio built with Next.js 16 App Router, React 19, TypeScript 7, Bun, and
Oxlint. Styling uses CSS Modules. The public pages are `/`, `/work`,
`/projects`, `/blog`, and `/blog/[slug]`.

## Setup

Install Bun 1.4.3 and Node.js 20.19+ or 22.12+ (matching `package.json`).
Bun manages dependencies and scripts; Next.js uses Node.js.

```sh
bun install --frozen-lockfile
bun run dev
```

Open http://localhost:3000. Use Bun for dependency changes and commit `bun.lock`;
do not create npm or pnpm lockfiles.
If Bun isn't found after installation, restart your shell or add
`$HOME/.bun/bin` to PATH.

## Checks and production preview

```sh
bun run typecheck
bun run lint
bun run test
bun run build
bun run start
```

- Type checking generates Next.js route types before checking the application,
  tests, and Next.js configuration.
- Oxlint enables correctness checks plus React Hooks, Fast Refresh, and
  accessibility rules. Warnings fail the lint command. Configuration lives in
  `.oxlintrc.json`.
- Tests cover blog metadata validation, ordering, filesystem loading, local
  images, and unknown post/asset handling.
- Next.js builds into `.next/` and prerenders the existing pages, posts, and
  local blog images. `bun run start` serves the production build on port 3000.
  This is a normal Next.js build, not a static-export-only deployment.

## Structure

- `src/app/`: App Router entry points, root metadata, not-found/error pages,
  and the blog image route.
- `src/components/`: page content and layout. Components run on the server
  by default; navigation hover/active state, stack tabs, analytics, and the
  error boundary run on the client.
- `src/lib/blog-catalog.ts`: metadata validation and newest-first ordering.
- `src/lib/blog-files.ts`: filesystem loading and local image resolution.
- `src/lib/blog.ts`: server-only access to the blog catalog.
- `src/blog/<slug>/`: post Markdown, metadata, and optional images.
- `public/`: favicon and shared static assets.

The layout preserves the existing fonts, CSS, and navigation. Vercel Analytics
still records only the About page (`/`).

## Writing a blog post

Create `src/blog/my-story/content.md` and `src/blog/my-story/info.json`:

```json
{
  "title": "My Story",
  "date": "2026-07-17",
  "description": "How I got into building things."
}
```

Use lowercase letters, numbers, and hyphens for folder names. The folder name
becomes the URL: `/blog/my-story`. Posts appear at `/blog`, newest date first,
with slug order breaking date ties. Metadata requires non-empty title and
description strings and a real calendar date in `YYYY-MM-DD` format.
Every folder is a published post; drafts and future-date scheduling are not supported.
Missing Markdown/metadata pairs or invalid metadata fail the build.

Write standard Markdown in `content.md`. The page already displays the title;
start sections with `##`. Raw HTML is ignored.

For post-local images, put files directly in the post's `assets/` folder and use
`![Description](./assets/example.webp)` (or `assets/example.webp`).
PNG, JPG/JPEG, GIF, WebP, SVG, and AVIF are supported. These are served at
`/blog/my-story/assets/example.webp`; missing referenced images fail the build.
Shared images can still live in `public/images/` and use
`![Description](/images/example.png)`.

Run `bun run dev` to preview; refresh the page after changing blog files.
Commit the Markdown, metadata, and any local images, then rebuild/deploy to
publish changes.
