# ARAM Mayhem page: build + augments

## Supported requests

`/` is ranked; `/mayhem` is ARAM Mayhem. The shared chat sends an explicitly validated page mode, and the server gates data work before ranked/player/LLM calls. Missing mode means ranked for API compatibility. Explicit Mayhem questions on ranked return a link to Mayhem with zero ranked calls. Ranked questions on Mayhem return guidance. On the Mayhem page, bare `大乱斗` / `ARAM` means Mayhem; only explicit normal ARAM (`普通大乱斗`, `匹配大乱斗`, `normal ARAM`, `classic ARAM`) gets the unsupported notice. On ranked, bare ARAM still gets that notice. Conflicting modes clarify. No message or parsed LLM intent can change the page scope.

Only the champion matters on the Mayhem page; there is no build-vs-augment topic. Every answer is one `mayhem_recommendation` card with the champion's Mayhem build first and its top augments below. Mayhem uses the real champion alias catalog and the ranked parser's shared champion matcher (long aliases first, English word boundaries, ambiguous aliases preserved). Any message naming exactly one known, unambiguous champion is answered and all other words are ignored, so `ez`, `ez 怎么玩`, `剑魔推荐一下`, `aatrox?`, `ez符文怎么选` (符文 here means augments) and `英雄伊泽瑞尔符文怎么选` work. Lane, matchup, counter or combo wording (`对线`, `vs`, `counter`, `连招`, lanes) is still answered with the general data plus a short note that it is not matchup-, lane- or combo-specific.

A message without a champion (`符文怎么选`, `那装备呢`, `推荐一下`) reuses the conversation's latest champion. `换光辉` switches champion. To avoid reusing a stale champion for an unrecognized new name, a champion-less follow-up containing `换`/`switch` or an English word outside a small filler list (`换Nobody`, `what about Nobody`) is treated as an unknown name. Unknown Chinese names without `换` cannot be detected and reuse the previous champion. Mayhem never calls an LLM.

Clarifications, each with its own message in English and Chinese: no champion and no context; an ambiguous alias (e.g. `电耗子` → Kennen or Zeri, listing candidates); several champions (listed); an unrecognized name; explicit ranked (`排位`, `ranked`, links to `/`); explicit normal ARAM (`普通大乱斗`, `匹配大乱斗`, `normal ARAM`, `classic ARAM`). Ambiguous, multiple and unknown names clear the remembered champion; ranked/normal-ARAM clarifications do not. Only the last ten messages count; a compact assistant marker (`[Mayhem context] {"championId":…}`) restores the champion at the history cap. It cannot override page mode. New chat and page switches clear context.

No matchup-specific Mayhem builds, normal rune pages, synergy, viability, or three-choice advice. Ranked intent behavior is unchanged.

## Source and contract

- Fixed public source: `https://op.gg/lol/modes/aram-mayhem/{catalog-slug}/build`; Chinese adds `/zh-cn`. No MCP ranked/normal-ARAM call is used.
- Cheerio parses rendered HTML, never executes upstream JavaScript. Identity checks require the expected canonical URL, HTML language and SSR root route. Only the root route is read from decoded Flight records; build content comes from semantic HTML tables, so nested Flight references do not lose items.
- Captions identify `SummonerSpells Table`, `SkillOrder Table`, `Items Table` (starter), `Boots Table`, and `Builds Table` (core). Required tables, headers, rows, cells, tooltip/image completeness, names, trusted image identity paths, skill order and sequence arrows are checked. A missing section or malformed entry fails the build rather than presenting a partial option. Exact duplicate rows from desktop/mobile tables are deduplicated; distinct options keep source order. This narrow observed layout contract may need updates when OP.GG changes. Completely removed upstream entries with no remaining structural evidence cannot be detected.
- One strict `mayhem_recommendation` contract (`contract.ts`): explicit mode, champion, Data Dragon portrait, `build` (locale, source URL, retrieval time, spells, starter, boots, core options, skill priorities and level orders) and `augments` (top 10 per rarity plus per-rarity totals, exclusions, source URL, retrieval time). No fake lane, sample, runes or win rates. Source identity of both parts is checked again at the recommendation boundary.
- The build adapter, augment adapter and Data Dragon icon set are fetched in parallel. If one source fails, the other is shown with an honest note; if both fail, the reply is `insufficient_data`. Ranked data is never substituted.
- OP.GG lists recommendations, not guaranteed optimal builds; actual augments may affect choices. There is no verified popularity or win-rate ordering for builds. Each core row is a separate sequence, never merged. Source play counts, win rates and normal rune pages are absent and remain absent.
- Actual localized image `alt` names are displayed as escaped React text next to optional icons. Icons come only from Data Dragon (reusing `src/lib/ddragon` and the ranked build card's `Icon`/`Chips`): champion portrait, summoner spells by Data Dragon string ID (`SummonerFlash`, from `summoner.json`), and items by numeric ID when Data Dragon knows them. Mayhem-only items (e.g. Hubris `126697`) and unknown IDs stay text-only; OP.GG CDN images are never used. The contract only accepts Data Dragon CDN URLs. An icon-set failure means text only, never a failed answer.
- Augments: the [existing adapter and rank rule](../augments/README.md) are kept; the card shows the top 10 per rarity, each rarity collapsed by default with a summary such as `Silver · top 10 of 49` / `白银 · 前 10 / 共 49`. No augment icons.
- Fixed HTTPS host, catalog-only slug, no redirects/credentials, 15-second timeout/cancellation, 4 MiB decoded-body cap, strict bounded schemas. Six-hour process cache separates champion, locale and resource; failures are evicted. The fetch reader is shared with the augment adapter, whose complete regression suite remains enabled. Initiator cancellation cancels shared work; other waiters can cancel their own waits. Errors return honest insufficient-data replies, never ranked fallback.

## Fixtures and verification

`fixtures/aatrox-en.html` and `aatrox-zh.html` project the actual Aatrox tables downloaded on 2026-12-13 from the two localized URLs above. Styling attributes and unrelated page sections are omitted; the root route is projected into a minimal SSR identity record. Nested images/tooltips, source names, rows, skills and arrows are retained. Snapshot assertions belong only to these fixtures, not live tests. `fixtures/data.ts` can relabel this fixture for routing/dependency tests; those tests prove routing, not other champions’ real item choices.

From `apps/chatbpt`:

```sh
pnpm test
pnpm lint
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm build
pnpm test:mayhem:live
pnpm test:mayhem:http
```

Offline unit/API/render tests use real aliases and the deterministic intent path, mock data only, and assert zero ranked/LLM calls for Mayhem and page mismatches. They cover the exact English regression, the reported `ez 大乱斗怎么出` → `符文怎么选` → `ez符文怎么选` → `英雄伊泽瑞尔符文怎么选` conversation, Chinese slang, vague prompts, matchup notes, ambiguity, champion follow-ups and switches, capped history, reset, reason-specific clarifications, mode conflicts/negation, partial and total source failure, top-10 slicing, icon resolution and icon-set failure, localized source parsing, malformed sources, cache isolation, cancellation, escaped and collapsed rendering, and navigation. API tests also verify mode validation and prevent a mocked LLM from changing ranked scope.

Opt-in live adapter tests fetch Aatrox and Lux builds, and Aatrox/Ezreal/Lux augments, in both locales, printing URLs/times/data without ephemeral item/count expectations. The portable production HTTP smoke builds on the existing auth cookie protocol with a random temporary password, no real secrets or LLM key. It refuses `.env*` files, chooses a free localhost port, verifies unauthenticated rejection and both authenticated pages, reproduces the original bug, the reported Ezreal conversation and Chinese aliases/followups, checks the combined card (build, top-10 augments, Data Dragon-only icons), reason-specific clarifications and ordinary ranked lane clarification, then stops its own server. It uses real OP.GG, not mocked API responses. It does not verify the login form or real-LLM ranked builds.

No Playwright or browser visual validation. Manual review remains necessary for responsive layout, keyboard/composer interaction, page switching/new chat, language selection, and the collapsed augment groups.
