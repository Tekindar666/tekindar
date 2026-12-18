# Deploy meju

## One-time setup

- In the Convex dashboard, generate a **production deploy key** for meju with `deployment:deploy` permission. Add it to Vercel project `meju` as `CONVEX_DEPLOY_KEY`, scoped to **Production only**.
- Keep Vercel's existing root directory `apps/meju-web`, production branch `main`, and Next.js preset. Set `NEXT_PUBLIC_CONVEX_URL` in Vercel's **Preview** environment to the backend previews should use. Other app variables remain configured as described in [environments.md](environments.md).
- In the Expo dashboard for [`@tekindar/mobile`](https://expo.dev/accounts/tekindar/projects/mobile), connect this GitHub repository and set the base directory to `apps/meju-mobile`.
- Store iOS distribution signing credentials and App Store Connect submission credentials on EAS before running the workflow. Use the project's Credentials page or `pnpm dlx eas-cli credentials --platform ios` from `apps/meju-mobile`. The production submit profile already targets App Store Connect app `6838117543`. Check that the EAS `production` environment has the app's production variables.

## Web and Convex: automatic on push

Pushing to `main` triggers the existing Vercel Git deployment. [`apps/meju-web/vercel.json`](../apps/meju-web/vercel.json) runs Convex from `packages/meju-backend`, where `convex.json` lives, and its `--cmd` switches back to `apps/meju-web` to run `pnpm run build`. Convex supplies the production `NEXT_PUBLIC_CONVEX_URL` to that build.

Order: build the web app → push Convex functions → Vercel publishes; a failed web build does not deploy Convex, and a failed Convex deploy prevents publication.

When `VERCEL_ENV != production`, only `pnpm run build` runs, using the configured Preview Convex URL; no Convex deployment is created or changed. No separate lint, typecheck, or test jobs gate deployment. Other Vercel apps are unchanged.

## iOS: manual release

[`release-ios.yml`](../apps/meju-mobile/.eas/workflows/release-ios.yml) has no push or pull-request triggers. It builds iOS with the `production` profile, then submits that exact build to App Store Connect using the `production` submit profile.

- **Expo dashboard:** open the project's **Workflows** page, start a new run, and select `release-ios.yml` and the branch/commit to release.
- **CLI:** from the source checkout you want to release, run:

  ```bash
  cd apps/meju-mobile
  pnpm dlx eas-cli workflow:run .eas/workflows/release-ios.yml
  ```

  The CLI uploads your local project files. Follow the run and submission status in the Expo dashboard.

EAS keeps build numbers remotely and increments them automatically. Change the user-facing `version` in `apps/meju-mobile/app.json` manually when needed. Submission uploads to App Store Connect/TestFlight; App Store review and public release remain manual.

References: [Convex on Vercel](https://docs.convex.dev/production/hosting/vercel), [EAS workflow syntax](https://docs.expo.dev/eas/workflows/syntax/), [build and submit jobs](https://docs.expo.dev/eas/workflows/automating-eas-cli/).
