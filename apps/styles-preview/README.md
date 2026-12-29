# styles-preview

An app to look at [@tekindar/styles](../../packages/styles/) on a phone. It shows each component's examples as the Expo version, or as the web version in a webview, with the code below it and a link to the docs. It's never published.

## Start it

With [Expo Go](https://expo.dev/go) on the phone (it has to support Expo SDK 58), from the root:

```bash
pnpm --filter styles-preview dev
```

Scan the QR code. The phone has to reach the computer. If they aren't on the same Wi-Fi, but both on Tailscale, use the computer's Tailscale name:

```bash
REACT_NATIVE_PACKAGER_HOSTNAME=<name> pnpm --filter styles-preview dev
```

A development build works too: start with `dev:client` instead of `dev`. `eas.json` has a profile for making one, but there is no EAS project yet, so run `eas init` first.

## Files

- `src/examples.ts`: finds the examples in `packages/styles/examples`. A new one shows up by itself. Files ending in `.web.tsx` are loaded on native too, for their code, but not rendered. So don't use `window` outside a component there.
- `src/code.tsx`: the code block. On iOS, a long press copies all of it.
- `src/docs.ts`: the address of a component's docs page.
- `src/app/`: the list, and the screen of one component.
- `src/web-example.tsx`: the webview, an [Expo DOM component](https://docs.expo.dev/guides/dom-components/).
- `src/look.tsx`: the palette, mode and native/web choices. They're kept while the app is open.
- `babel.config.js`: adds each example's own text to it, for the code block. An edit shows up right away.
- `app.config.js`: finds the docs pages in `apps/styles-docs`. Everything else is in `app.json`.
- `metro.config.js`: gives the webview only one React. This repo has two versions, and Expo sorts that out only for native code.

Restart the server after changing one of these config files.

`react-native-web` is only there for Expo's error screen inside the webview.
