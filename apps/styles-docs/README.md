# styles-docs

The docs site for [@tekindar/styles](../../packages/styles/), made with Astro Starlight.

- `src/content/docs/`: the pages. The folders are the groups in the sidebar.
- `<Preview file="button/variants.tsx" />` shows an example with its code. The examples are in [packages/styles/examples](../../packages/styles/examples/), shared with [styles-preview](../styles-preview/).
- `src/preview/`: how that works. Each preview is an iframe of its own small page, so the site's styles can't reach it. The palette and mode are kept in the browser's `localStorage`.

Needs Node 22.23.4 or newer. From the root:

```bash
pnpm --filter styles-docs dev      # no search
pnpm --filter styles-docs build
pnpm --filter styles-docs preview  # the built site, with search
```

`@astrojs/mdx` is listed only to hold it at 8.1: 8.2 needs a newer Markdown package than Starlight 0.43 brings. Remove it once Starlight has caught up.

`.github/workflows/styles-docs.yml` publishes the site to GitHub Pages under `/tekindar/`. That needs Settings → Pages → Source set to GitHub Actions, once.
