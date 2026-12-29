# Mobile development

This app supports both Expo Go and development builds. Expo Go uses Clerk-hosted authentication in a browser session; development and production builds keep Clerk's native authentication UI, which requires native modules and iOS 17 or later. Both use real Clerk sessions and the same Convex backend—there is no mock-data mode.

## Configuration

Create an ignored `apps/mobile/.env.local` with:

```dotenv
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=<publishable key from the existing web app's Clerk development instance>
EXPO_PUBLIC_CONVEX_URL=<the matching Convex development deployment URL>
```

Do not use a Clerk secret key. These two public values are bundled into the app.

In the existing Clerk application's dashboard:

- Enable the Native API under Native applications.
- Ensure the Convex JWT template named `convex` is configured, as required by the web integration.
- Start with the existing email authentication methods. Google and Apple require additional native configuration; web OAuth credentials alone are not sufficient.

The root layout connects Clerk to Convex and provides Recipes, Create, and Settings tabs. Settings selects its auth controls using Expo's `isRunningInExpoGo()`: hosted authentication in Expo Go, or native AuthView and UserButton in builds. Native components are loaded lazily so Expo Go never evaluates them. Both paths share sign-out and Convex connection status. Recipes and Create require sign-in; saving uses the same authenticated Convex mutations in both environments.

Expo Go supports sign-in/sign-up through Clerk's hosted UI, but native profile management is only available in an installed build. The hosted callback returns to the existing Settings route. Keep the Native API and Convex JWT template configured on the same Clerk development instance.

### Device auth checks

- Open the app signed out: all three tabs remain available; Create links to Settings.
- In Settings, sign up or sign in; finish any required verification or session tasks. The auth modal should then close.
- Confirm Settings shows "Connected to your recipe account." Clerk sign-in alone does not prove Convex accepted the token.
- Open Create and confirm the form is available.
- Close and reopen the app to check session persistence.
- Sign out in Settings and confirm Create returns to the sign-in prompt.
- Cancelling the auth modal or hosted browser session should return to Settings without signing in.
- In Expo Go, check sign-in and sign-up separately, verify that a failed attempt can be retried, and confirm a successful login returns to Settings without an unmatched-route error.
- In Expo Go, save a recipe and reopen it from Recipes to verify real backend access.
- In a development build, confirm the native AuthView still opens and UserButton still manages the profile.

## First iPhone build

Requires an Expo account and a paid Apple Developer membership. Run all EAS commands from `apps/mobile`.

1. Run `npx eas-cli@latest login`.
2. Run `npx eas-cli@latest init` and select or create the intended Expo project. This writes the real project ID into app.json.
3. Run `npx eas-cli@latest build:configure --platform ios`. Keep the development profile in eas.json. Choose a unique iOS bundle identifier when prompted.
4. In that Expo project's dashboard, add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY and EXPO_PUBLIC_CONVEX_URL to the **development** environment with plaintext visibility. Local ignored env files are not uploaded with the project.
5. Run `npx eas-cli@latest device:create`. Open its registration URL in Safari on your iPhone and follow the profile installation steps.
6. Run `npx eas-cli@latest build --platform ios --profile development`. Log in to Apple when prompted, let EAS manage signing credentials, and include your registered iPhone.
7. Once the build finishes, open the installation link or scan its QR code on your iPhone and install the app.
8. Enable Developer Mode under Settings > Privacy & Security, restart, and confirm if iOS prompts you. The setting may appear only after installing a development app.

The development profile uses internal distribution, not TestFlight or the App Store. Do not commit signing credentials.

## Daily development

For **Expo Go**, from the repository root:

```sh
npm run dev:mobile:go
```

Scan the QR code with your phone and open it in Expo Go. Sign in from Settings using Clerk's hosted page. Your phone's Expo Go version must support this project's Expo SDK 58. If LAN connectivity fails, run `npx expo start --go --tunnel` from `apps/mobile`.

For an installed **development build**, from the repository root:

```sh
npm run dev:mobile
```

Or, from this directory:

```sh
npx expo start --dev-client --clear
```

Keep your computer and iPhone on the same network. Open the installed development app and connect to Metro using its QR code or development-server list. Do not open Expo Go.

If LAN connectivity is blocked, try `npx expo start --dev-client --tunnel` (Expo may ask to install its tunnel helper).

React/TypeScript edits refresh without rebuilding. Rebuild after native dependencies or native configuration change.

## Looks

The app is made with [`@tekindar/styles`](../../packages/styles/), always in the dark version of its `still` palette. `src/app/_layout.tsx` has the `Theme`. The navigation takes the same colors from `src/colors.ts`.

`src/components/status.tsx` is for text that TalkBack should read out when it changes, which the library's `Text` doesn't do.

Clerk's native views get their colors from `clerk-theme.json`, a copy of that palette. Change it together with the palette. It's built into the app, so it needs a new native build. Other style changes update through Metro.

## Languages

Settings has a list to pick English or Simplified Chinese from. The choice is saved on the device with AsyncStorage and updates navigation and app-owned screens immediately. Before a choice is saved, the app follows the device's preferred supported language, with English as the fallback.

Recipe content is not translated. Clerk's native authentication and account views manage their own localization separately.

To check on a device, switch languages in Settings, visit each tab and a recipe, then close and reopen the app to confirm the choice persists. Check the signed-out prompts too.

## Tests

`pnpm --filter meju-mobile test` covers the recipe form (adding rows, what gets saved, errors, saving twice) and picking a language. The setup is in `jest.config.js`, like in `packages/styles`.

## Checks

```sh
pnpm --filter meju-mobile lint
pnpm --filter meju-mobile typecheck
```
