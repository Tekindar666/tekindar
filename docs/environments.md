# Environments

Secrets never go in git. Each platform is the source of truth for its app, with separate values per environment (development, preview, production). Locally, every app has one `.env.local`, pulled from its platform. All `.env*` files are gitignored.

Don't edit `.env.local` by hand. Change the value on the platform, then pull again.

## Where each app gets its environment

| App | Source | Local file |
|---|---|---|
| `apps/meju-web` | Vercel project `meju`, Development | `apps/meju-web/.env.local` |
| `apps/meju-mobile` | EAS project `@tekindar/mobile`, `development` | `apps/meju-mobile/.env.local` |
| `packages/meju-backend` | Convex project, your cloud dev deployment | `packages/meju-backend/.env.local` (written by `convex dev`) |
| `apps/chatbpt` | Vercel project `chatbpt`, Development | `apps/chatbpt/.env.local` |
| `apps/type_ninja` | Vercel project `type-ninja` (no env vars yet) | none |
| `apps/portfolio` | Vercel project `portfolio` (no env vars yet) | none |
| `apps/effect-admin` | not deployed yet (homelab later); set `GITHUB_TOKEN` by hand | `apps/effect-admin/.env.local` |

Backend runtime variables such as `CLERK_JWT_ISSUER_DOMAIN` live on the Convex deployment itself, not in a local file.

## First time on a machine

Log in once per machine. Each command opens a browser.

```bash
pnpm install

cd apps/meju-web
pnpm dlx vercel login
pnpm dlx vercel link            # choose the existing `meju` project

cd ../chatbpt
pnpm dlx vercel link            # choose the existing `chatbpt` project

cd ../meju-mobile
pnpm dlx eas-cli login          # account: tekindar

cd ../../packages/meju-backend
pnpm exec convex login
```

## Pull environments

Run from the repository root:

```bash
(cd apps/meju-web && pnpm dlx vercel env pull .env.local)
(cd apps/chatbpt && pnpm dlx vercel env pull .env.local)
(cd apps/meju-mobile && pnpm dlx eas-cli env:pull --environment development)
(cd packages/meju-backend && pnpm exec convex dev --once)
```

`convex dev --once` asks which project and deployment to use the first time. Choose the existing meju project and your dev deployment.

## Convex dev deployment is shared

All machines and worktrees use the same cloud dev deployment. `convex dev` pushes functions on every save, so run it in only one place at a time:

```bash
pnpm dev:meju-convex
```

`pnpm dev` starts the web and mobile apps only. They can run anywhere against the shared dev deployment.

## Add or change a variable

Change it on the platform for each environment that needs it, then pull again on every machine.

```bash
# meju-web or chatbpt
(cd apps/meju-web && pnpm dlx vercel env add NAME development)

# meju-mobile
(cd apps/meju-mobile && pnpm dlx eas-cli env:create --environment development --name NAME --value VALUE --visibility plaintext)

# meju-backend
(cd packages/meju-backend && pnpm exec convex env set NAME VALUE)
```

Only `NEXT_PUBLIC_*` and `EXPO_PUBLIC_*` values reach the browser or app bundle, and they are public. Real secrets, like `CLERK_SECRET_KEY`, must not use those prefixes.
