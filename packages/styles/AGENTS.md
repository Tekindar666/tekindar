# @tekindar/styles

Read `README.md` for how the files are organized. The rules below keep the components small, and the same on the web and in Expo.

## Props

- Props go in `Name.types.ts`, without DOM or CSS types. The web and Expo versions both use that file.
- No props for one platform only. If a prop can't work on both, ask first.
- Pressing is `onPress`. `onChange` gives the new value, never an event. A yes/no value is called `on`.
- `style` is `Placement`: where the component sits. No `className`, and no props for colors or fonts.
- Fewer props is better. Add one only when a real page needs it.

## Code

- Imports between files have no extension (`./Button.types`), so Expo's bundler can pick `.native` files. Never import a `.native` file by its full name.
- No runtime dependencies besides React, and in Expo `react-native` and `react-native-safe-area-context`. Start from what the platform has, like a real `<select>` or the iOS action sheet.
- A file that only Expo uses ends in `.native.ts` or `.native.tsx`, also when there is no web version of it.
- `"use client"` only in files with state, effects or event handlers. Leave it out where a page on the server may pass `link`, like in ListItem: Next.js can't pass `next/link` to a client component.
- In code that runs in Expo, don't use `toSorted`, even though the linter suggests it: Expo Go's JavaScript engine doesn't have it. Types, tests and `expo export` don't catch that, only a phone does.
- What covers the whole page, like Dialog, renders its own `<Toasts />` on top.
- A router's link component comes in through a `link` prop. Don't import Next.js or expo-router.

## Looks

- Colors, spacing, radius and font sizes come from `src/tokens.ts`.
- On the web, looks go in the component's `.module.css`, with the tokens as `var(--ts-…)`. A test fails on a variable that doesn't exist.
- In Expo, they go in `StyleSheet.create` at the bottom of `Name.native.tsx`. Colors come from `useTheme()`, fonts from `font()`.
- Change both versions together, so they keep looking the same.
- Buttons look like text: no border, no fill, underline on hover, dimmed while pressed. `danger` is the only color that isn't gray.
- What you tap is at least `--ts-size-touch` high (`size.touchNative` in Expo), except links in text.
- In Expo, everything you can press has a role, a label and its state. Text grows with the system font size, so don't give it a fixed height.
- Keep the focus outline visible, and turn off motion under `prefers-reduced-motion` (`useReducedMotion()` in Expo).

## Docs

A changed prop or behavior changes its docs page in the same task. A new component needs:

1. both versions, `Name.tsx` and `Name.native.tsx`, and an export in `src/index.ts`
2. tests for what it does, in both: `Name.test.tsx` and `Name.native.test.tsx`
3. an example in `examples/<name>/`, written like code in a real app, that runs on both. styles-preview picks it up by itself. End its name in `.web.tsx` only if it makes no sense on a phone
4. a page in `apps/styles-docs/src/content/docs/<group>/` whose `title` is the component's name: one line on what it's for, an "Also known as" line with the names people would search for, a `<Preview>`, a props table, and notes only on behavior that isn't obvious or is different in Expo

Tests fail when the Expo version or the page is missing.

## Check

From the root:

```bash
pnpm turbo lint typecheck test --filter=@tekindar/styles --filter=styles-docs --filter=styles-preview
pnpm --filter styles-docs build
pnpm --filter styles-preview exec expo export --platform ios
```
