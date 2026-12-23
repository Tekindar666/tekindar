# Meju recipe tags: handoff

Finish the recipe tagging feature for meju. Backend stage one is done. The remaining work is a few small backend queries, the web client, and the mobile client.

## Feature

- A user can add tags to a recipe when creating it.
- A user can change a recipe's tags on the web edit page.
- A user can filter their recipes by tag.

## Decisions already made (do not revisit)

- **Join table, not an array on the recipe.** Convex indexes cannot look inside arrays, so tags live in `recipeTags` (`ownerId`, `recipeId`, `tag`), one row per recipe–tag pair.
- **Anki-style tags.** A tag has no record of its own. It exists while at least one `recipeTags` row uses it. Matching is plain string equality.
- **Tags are set on create and replaced on update.** `recipes.update` takes an optional full tag list and replaces the recipe's tags with it. `recipes.edit` (MCP) does not accept tags yet.
- **`tags` is optional** on `recipes.create` and `recipes.update`, so existing clients keep working. When `tags` is absent on update, tags are untouched.
- **Normalization is trim + drop empty only.** Duplicates within one recipe are allowed for now. No lowercasing: `Dinner` and `dinner` are different tags.
- **Deleting a recipe deletes its tag rows** inside `recipes.remove` (no triggers library).
- **No try/catch around writes in mutations.** A mutation is a transaction, and a throw rolls everything back.

## Current backend state

`packages/meju-backend/convex/`:

- `schema.ts`: `recipeTags` with indexes `by_owner_tag` (`ownerId`, `tag`) and `by_recipe` (`recipeId`).
- `recipes.create`: args are `...recipeFields` plus `tags?: string[]`. It inserts the recipe, then one `recipeTags` row per trimmed, non-empty tag.
- `recipes.update`: args are `recipeId`, `...recipeFields`, plus `tags?: string[]`. When `tags` is present, it deletes the recipe's `recipeTags` rows and inserts one row per trimmed, non-empty tag, in the same mutation.
- `recipes.listByTag({ tag, paginationOpts })`: trims `tag`, paginates `recipeTags` through `by_owner_tag` for the current user, and hydrates the rows into recipe docs.
- `recipes.remove`: deletes the recipe's `recipeTags` rows, then the recipe.
- `tags.listTagsByOwner`: returns raw `recipeTags` rows, so it repeats a tag once per recipe. Not usable for a tag picker as-is.

## Remaining work

### 1. Backend queries (`packages/meju-backend/convex/tags.ts`)

- **`tags.listMine` → `string[]`**: the current user's distinct tags, sorted. Replace or remove `listTagsByOwner`.
  - Do not `.collect()` every row and dedupe. Walk the `by_owner_tag` index one distinct tag at a time: take `.first()` with `q.eq("ownerId", id)`, then `.first()` again with `q.eq("ownerId", id).gt("tag", lastTag)`. That reads one row per distinct tag. Cap the loop (for example 200 tags).
- **`tags.listForRecipe({ recipeId: v.string() })` → `string[]`**: tags for one recipe through `by_recipe`. Follow `recipes.getMine`: `normalizeId`, then return `[]` unless the recipe belongs to the current user.
- Remove the duplicated auth boilerplate only if it stays small. Optional.

### 2. Web (`apps/meju-web`)

Read `apps/meju-web/AGENTS.md` first. This Next.js version differs from your training data.

- **Create form** (`src/app/recipe/RecipeForm.tsx`, `src/app/recipe/create/page.tsx`): add a tag input. Follow the existing ingredient list pattern (draft input, Enter to add, list of entries). Send `tags` to `recipes.create`.
  - Pitfall: `RecipeForm` is shared with the edit page, and its values go to `recipes.update`, which rejects unknown fields. Do not add `tags` to `RecipeValues` in `packages/meju-recipes`. Keep tags in a separate prop and callback argument. The edit page loads `tags.listForRecipe`, passes it as `initialTags`, shows the tag input, and sends the full tag list to `recipes.update`.
- **Recipe page** (`src/app/recipe/[id]/page.tsx`): show the recipe's tags from `tags.listForRecipe`. Read-only.
- **Recipe list** (`src/app/recipe/page.tsx`): add a tag filter using `tags.listMine`. With a tag selected, the list source becomes `usePaginatedQuery(api.recipes.listByTag, { tag })` instead of `listMine`. The existing client-side text search (`search.ts`) still runs on whichever results are loaded. With no tag selected, behavior is unchanged.
- **MCP tool** (`src/lib/mcp/tool.ts`, `create_recipe`): add `tags: z.array(z.string()).optional()` to the strict input schema and mention tags in the description. Do not add tags to `edit_recipe`.

### 3. Mobile (`apps/meju-mobile`)

Read `apps/meju-mobile/AGENTS.md` first. Check the Expo SDK version before using any Expo API.

- **Create** (`src/app/create.tsx`): tag input like the ingredient input. Pass `tags` to `recipes.create`.
- **Recipe view** (`src/components/saved-recipe.tsx`): show tags read-only.
- **List** (`src/app/(recipes)/index.tsx`): same tag filter behavior as the web list.
- Do not show tags on the edit screen.

### 4. Strings

Add every new UI string to `packages/meju-i18n/src/index.ts` in **both** locales (English and Chinese).

## Validation

- Backend: `cd packages/meju-backend && npx tsc --noEmit -p convex && npm run lint`.
- Whole repo: `pnpm typecheck` and `pnpm lint` from the root.
- Do not use Playwright to validate changes (repo rule).
- There are no automated tests in the repo yet. If you add `convex-test` coverage, cover create with tags → `listByTag` → `listForRecipe` → remove (tag rows gone), plus another user being unable to read the tags.
- Report what passed, what failed, and what was not run.

## Constraints

- The Convex dev deployment is shared (see `docs/environments.md`). Run `pnpm dev:meju-convex` in one place only.
- Pushing to `main` deploys web and Convex to production (see `docs/deploy.md`). Work on a feature branch and do not push to `main` or deploy without asking.
- Keep comments rare. Only explain non-obvious constraints.
- Out of scope: tag editing on mobile and MCP, tag rename, case-insensitive tags, deduplicating tags, tag hierarchies.
