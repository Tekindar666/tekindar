# ARAM Mayhem augment rankings

On `/mayhem`, any message naming one champion (e.g. `EZ 海克斯推荐`, `ez符文怎么选`, `Ezreal`) returns one card with the champion's [Mayhem build](../mayhem/README.md) followed by these augment rankings. The ranked page links to `/mayhem` rather than serving augment data. No synergy, viability or three-choice feature is supported.

## Source and rank rule

- Public source: `https://op.gg/lol/modes/aram-mayhem/{slug}/augments`; Simplified Chinese adds `/zh-cn` before `/lol`. Slugs come from the existing champion catalog's internal keys (including `monkeyking`, `nunu`, `renata`), never user-provided URLs.
- `source.ts` is a narrow server-side page adapter. It checks the response URL, HTML language, canonical URL, and SSR route. It JSON-decodes `self.__next_f.push([1, "..."])` chunks, joins them, and finds the component with `{data: [...]}` props, without a fixed component ID, evaluating JavaScript, or interpreting arbitrary Flight references. Consumed fields are Zod-validated. Missing/ambiguous components, unexpected structures, malformed data, duplicate IDs, and empty usable data fail closed.
- OP.GG **rarity** maps `1 → Silver / 白银`, `4 → Gold / 黄金`, `8 → Prismatic / 棱彩`. It is separate from **tier**, which measures strength. Each rarity is sorted by tier ascending, popularity descending, then numeric ID ascending. Tier `0` is displayed as `OP`; `1–5` retain their numeric source labels. The ordering is **OP.GG tier then popularity**, not an official exact rank.
- The MCP `lol_list_aram_augments` tool is not used: it omits low-numbered tiers and rarity. The opaque `performance` score is neither used nor called win rate.
- Incomplete names/rarities are excluded, never guessed. Unknown future integer tiers/rarities are excluded separately. Both counts, the non-exhaustive limitation, source link, and UTC retrieval time are shown. Entirely unusable or unavailable data produces an insufficient-data reply, without a ranked fallback.

## Fetching and display

Only the fixed HTTPS OP.GG origin is fetched, without credentials or redirects. Fetch and body reading have a 15-second timeout and cancellation, a 4 MiB decoded-body limit, and at most 2,000 source rows. A process-local `TtlCache` retains validated results for 6 hours, keyed by champion ID and locale; failures are evicted. Concurrent identical requests share work. Cancelling the initiating request also cancels that shared fetch; other waiters can cancel their own wait independently. Source layout changes may require updating this adapter; no access restrictions are bypassed.

Mayhem requests use deterministic alias resolution and ranking. They do not call the LLM, player/ranked data or main-position lookups (Data Dragon icons are fetched for the build only). The summary API rejects background summarization for Mayhem responses.

The full ranking is fetched and validated, then the reply keeps the top 10 per rarity in rank order, plus each rarity's total (`mayhemAugmentsSchema` checks the slice matches the total). `MayhemCard` (`src/app/mayhem-card.tsx`) renders the three rarities as collapsed `<details>` with summaries like `Silver · top 10 of 49` / `白银 · 前 10 / 共 49`. Names are React text, never upstream HTML or Markdown. A short validated champion context marker preserves the conversation when the 10-message history window drops the original user prompt. It cannot change the authoritative request mode.

## Verification

From `apps/chatbpt`:

```bash
pnpm test
pnpm lint
pnpm exec tsc --noEmit
pnpm build
# Separate, opt-in read-only live requests; no API keys or app password needed:
pnpm test:mayhem:live
```

On a fresh checkout, `pnpm exec next typegen` generates the existing app's `LayoutProps` type before standalone `tsc`. A build also generates it. Do not run Playwright for this change.

Offline tests cover the captured Ezreal dataset, chunk splitting and JSON escapes, all tiers and rarity mapping, ordering, metadata exclusions, malformed/wrong pages, size limits, source failures/timeouts/cancellation, cache expiry and locale separation, ranked-page routing, top-10 slicing and contract invariants (`src/lib/mayhem/recommend.test.ts`), and React server rendering of collapsed groups and untrusted names (`src/lib/mayhem/render.test.ts`). `fixtures/ezreal.json` projects the 223 source rows captured on 2026-12-13 from the English source above (ranking fields plus the first tooltip for escaping); the test helper wraps them in the observed SSR shape. Live tests are excluded from normal `pnpm test`; they fetch Aatrox, Ezreal and Lux augments, plus Aatrox and Lux builds, in both locales through the same adapters and print counts, tiers, localized first entries, URLs, and retrieval times.

Verification snapshot: Ezreal 49 silver / 79 gold / 58 prismatic, 37 incomplete; Lux 50 / 81 / 55, 34 incomplete; both include tiers 0–5. Counts are observations, not permanent live-test expectations. Browser layout and interaction still require manual review; server-rendering checks are not a visual browser test.
