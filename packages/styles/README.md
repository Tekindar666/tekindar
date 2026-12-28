# @tekindar/styles

Small, plain React components for my apps. Web only for now: Expo versions of the same components come later, with the same props.

Every component has a docs page with examples and a props table, in [apps/styles-docs/src/content/docs](../../apps/styles-docs/src/content/docs/). Read the files directly, or run the site from the root:

```bash
pnpm --filter styles-docs dev
```

## Use

Add `"@tekindar/styles": "workspace:*"` to the app and list the package in `transpilePackages` ([full setup](../../apps/styles-docs/src/content/docs/index.mdx)). Wrap the app in `Theme`; there is no stylesheet to import.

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

Needs a browser from mid-2024 or newer, because the colors use CSS `light-dark()`.

## Files

- `src/tokens.ts`: every color, space, radius and font size. Start here to change the looks everywhere.
- `src/Button/`, and a folder like it for each component:
  - `Button.types.ts`: the props, shared with the Expo version later
  - `Button.tsx`: the web version
  - `Button.module.css`: its looks
- `src/Theme/variables.ts`: turns the tokens into CSS variables. `space.md` becomes `--ts-space-md`.
- `src/Field/`: the label, hint, error and input line that TextField, NumberField and Select share. Not exported.
- `src/placement.types.ts`: what `style` accepts.

Rules for changing or adding a component are in [AGENTS.md](AGENTS.md).
