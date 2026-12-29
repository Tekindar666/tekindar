# meju

A meal-planning app for choosing what to cook from ingredients at home.

> Work in progress.

## Layout

- `apps/meju-web` — Next.js web app
- `apps/meju-mobile` — Expo + React Native app with TypeScript
- `packages/meju-backend` — shared Convex backend

 The previous Next.js server actions, Drizzle schema, migrations, and Neon integration have been removed. Convex now contains the authentication setup, user profile functions, and authenticated recipe CRUD functions. Configure Convex Auth's JWT environment variables on the development deployment before testing sign-in.

## Looks

The web app is made with [`@tekindar/styles`](../../packages/styles/), always in the dark version of its `still` palette (`src/app/layout.tsx`). What the library doesn't have, like the header and the ingredient sidebar, has its own CSS module that uses the library's `--ts-…` variables. Clerk's forms and account menu get the same colors in `src/app/AppProviders.tsx`.

The mobile app still takes its colors from `packages/meju-ui`.

## Languages

English and Simplified Chinese (`zh-CN`) interface text lives in `packages/meju-i18n/src/index.ts`, shared by web and mobile. Chinese messages must have the same keys as English; TypeScript checks this.

- Web starts in English. The navbar selector updates the interface and Clerk auth UI, and saves a one-year cookie. The server reads that cookie to render the correct language and HTML `lang` on subsequent visits. URLs do not change.
- Mobile starts with the device's preferred supported language (English fallback), unless a language was saved with the dropdown in Settings. Preferences are stored locally with AsyncStorage, not synced between devices.
- Recipe text is never automatically translated. Dates and displayed nutrition numbers use the chosen locale; recipe dates retain their existing UTC day.

## Pantry and "can make"

- `/pantry` on web and the Pantry tab on mobile list the ingredients you have at home. Enter adds an item; each item has a remove button. There are no quantities: an item is in the pantry or not. Names are stored lowercased and trimmed, empty names are rejected, and adding an existing name does nothing. Data lives in the Convex `pantryItems` table (`convex/pantry.ts`), scoped to the signed-in user.
- On web, the "can make" toggle on `/recipe` hides the search and tag filter, loads all your recipes plus the pantry, and ranks them in the browser (`src/app/recipe/can-make.ts`). An ingredient matches a pantry item only when the names are equal after lowercasing and trimming (`egg` does not match `eggs`). Recipes with every ingredient in the pantry come first, then fewer missing ingredients; ties stay newest first. Recipes with no matching ingredients are hidden. Mobile has no "can make" view.

## MCP recipe tools

The authenticated MCP endpoint is `https://www.meju.app/mcp`. It exposes:

- `create_recipe`: requires `name`, `instructions`, and `ingredients`, an array of `{ name, amount? }` objects. `name` is the plain ingredient (for example `eggs`) and is used for search; `amount` is optional free text for quantity and preparation (for example `2 large, beaten`). Plain strings are not accepted. Optional nutrition fields are `proteinGrams`, `fatGrams`, and `caloriesKcal` (non-negative numbers). Returns `recipeId`.
- `edit_recipe`: requires `recipeId` and at least one field to change. Omitted fields stay unchanged. Supplied ingredients use the same `{ name, amount? }` objects and replace the whole list; supplied instructions replace the whole text. Use `null` to clear an optional nutrition field. Returns `recipeId`.
- `ping`: connectivity check.

Edits require a recipe ID returned by creation or obtained from the app; recipe search/listing is not exposed by this endpoint yet. Both recipe tools operate only on the authenticated user's account, enforced by Convex. Editing another user's recipe is refused. Repeating a create call creates another recipe; do not automatically retry it after an uncertain result.

## Authentication setup

- Configure Clerk OAuth/MCP for the endpoint and use **JWT access tokens**, not opaque tokens. The access token audience must include `https://www.meju.app/mcp`.
- The web server needs its existing Clerk keys and `NEXT_PUBLIC_CONVEX_URL` pointing at the same Convex backend as the app.
- Convex needs `CLERK_JWT_ISSUER_DOMAIN` for the same Clerk instance. `packages/meju-backend/convex/auth.config.ts` accepts both the app's `convex` audience and the MCP audience. OAuth and app tokens must identify the same Clerk user with the same issuer and subject, so both resolve to the existing recipe owner.
- For a different endpoint, set the web server's `MCP_RESOURCE_URL` and update the MCP `applicationID` in `packages/meju-backend/convex/auth.config.ts` to the exact same URL, then configure that audience in Clerk.
- Deploy the backend changes and web server together. Local tests mock token verification and backend HTTP calls; a live OAuth connection is still required to verify Clerk configuration end to end.

## Tests

`pnpm --filter meju-web test` covers the recipe form: moving with the arrow keys, adding with Enter, what gets saved, and errors.

## Commands

Run from the repository root:

```bash
pnpm dev:meju-web
pnpm dev:meju-mobile
pnpm dev:meju-convex
```

`pnpm dev:meju-convex` runs `convex dev` in `packages/meju-backend`. See [docs/environments.md](../../docs/environments.md) for env setup.
