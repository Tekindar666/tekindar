# @tekindar/styles

Read `README.md` for how the files are organized. The rules below keep the components small, and usable in Expo later.

## Props

- Props go in `Name.types.ts`, without DOM or CSS types. The web and Expo versions both use that file.
- Pressing is `onPress`. `onChange` gives the new value, never an event. A yes/no value is called `on`.
- `style` is `Placement`: where the component sits. No `className`, and no props for colors or fonts.
- Fewer props is better. Add one only when a real page needs it.

## Code

- Imports between files have no extension (`./Button.types`), so Expo's bundler can pick `.native` files.
- No runtime dependencies besides React. Start from what the browser has, like a real `<select>`.
- `"use client"` only in files with state, effects or event handlers.
- A router's link component comes in through a `link` prop. Don't import Next.js.

## Looks

- Looks go in the component's `.module.css`. Colors, spacing, radius and font sizes come from `src/tokens.ts`, as `var(--ts-…)`. A test fails on a variable that doesn't exist.
- Buttons look like text: no border, no fill, underline on hover. `danger` is the only color that isn't gray.
- What you tap is at least `--ts-size-touch` high, except links in text.
- Keep the focus outline visible, and turn off motion under `prefers-reduced-motion`.

## Docs

A changed prop or behavior changes its docs page in the same task. A new component needs:

1. an export in `src/index.ts`
2. an example in `apps/styles-docs/src/examples/<name>/`, written like code in a real app
3. a page in `apps/styles-docs/src/content/docs/<group>/` whose `title` is the component's name: one line on what it's for, an "Also known as" line with the names people would search for, a `<Preview>`, a props table, and notes only on behavior that isn't obvious

A test in `styles-docs` fails when the page is missing.

## Check

From the root:

```bash
pnpm turbo lint typecheck test --filter=@tekindar/styles --filter=styles-docs
pnpm --filter styles-docs build
```
