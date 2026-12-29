# @tekindar/styles

Small, plain React components for my apps, on the web and in Expo. Both have the same names and props.

Every component has a docs page with examples and a props table, in [apps/styles-docs/src/content/docs](../../apps/styles-docs/src/content/docs/). Read the files directly, or run the site from the root:

```bash
pnpm --filter styles-docs dev
```

To see the Expo versions on a phone, start [styles-preview](../../apps/styles-preview/).

## Use

Add `"@tekindar/styles": "workspace:*"` to the app and wrap it in `Theme`. Next.js and Expo each need one or two more steps: see [the setup](../../apps/styles-docs/src/content/docs/index.mdx). There is no stylesheet to import.

```tsx
"use client";

import { useState } from "react";
import { Button, Screen, TextField } from "@tekindar/styles";

export function Pantry() {
  const [draft, setDraft] = useState("");
  return (
    <Screen title="Pantry">
      <TextField label="Add an ingredient" value={draft} onChange={setDraft} />
      <Button onPress={() => setDraft("")}>Add</Button>
    </Screen>
  );
}
```

On the web this needs a browser from mid-2024 or newer, because the colors use CSS `light-dark()`. Menu opens next to its button in browsers that know CSS `position-area` (from 2024 to early 2026, depending on the browser), and at the bottom of the window in older ones.

## Files

- `src/tokens.ts`: every color, space, radius and font size. Start here to change the looks everywhere.
- `src/Button/`, and a folder like it for each component:
  - `Button.types.ts`: the props, shared by both versions
  - `Button.tsx`: the web version
  - `Button.module.css`: its looks
  - `Button.native.tsx`: the Expo version, with its looks at the bottom
- `examples/button/`, and a folder like it for each component: the examples in the docs site and in styles-preview. One that ends in `.web.tsx` only runs on the web.
- `src/Theme/variables.ts`: turns the tokens into CSS variables. `space.md` becomes `--ts-space-md`. The Expo versions read the tokens directly, and get the colors from `useTheme` in `Theme.native.tsx`.
- `src/Field/`: the label, hint, error and input line that TextField, NumberField and Select share. On the web, Choice uses its CSS for the label. Not exported.
- `src/Tap/`: the touch area that Button, Toggle, Checkbox and Choice share in Expo. Not exported.
- `src/Sheet/`: the list that Select and Menu open in Expo: the iOS action sheet, or a full-screen list on Android. Not exported.
- `src/toast/`: `toast()`, and `Toasts`, the place where messages show up. The outermost `Theme` has one, and an open `Dialog` has its own on top, because it covers and disables the page. `store.ts` keeps the current message, for both the web and Expo.
- `src/placement.types.ts`: what `style` accepts.

The web tests run in Vitest. The Expo ones (`*.native.test.tsx`) run in Jest, because React Native only supports that.

Rules for changing or adding a component are in [AGENTS.md](AGENTS.md).
