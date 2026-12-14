# ARAM Mayhem builds and page boundary

## Supported requests

`/` is ranked; `/mayhem` is ARAM Mayhem. The shared chat sends an explicitly validated page mode, and the server gates data work before ranked/player/LLM calls. Missing mode means ranked for API compatibility. Explicit Mayhem questions on ranked return a link to Mayhem with zero ranked calls. Ranked questions on Mayhem return guidance. On the Mayhem page, bare `大乱斗` / `ARAM` means Mayhem; only explicit normal ARAM (`普通大乱斗`, `匹配大乱斗`, `normal ARAM`, `classic ARAM`) gets the unsupported notice. On ranked, bare ARAM still gets that notice. Conflicting modes clarify. No message or parsed LLM intent can change the page scope.

Mayhem uses the real champion alias catalog and the ranked parser’s shared champion matcher (long aliases first, English word boundaries, ambiguous aliases preserved). Rules are deliberately loose: once a message has exactly one known champion and a topic (builds: 出装/装备/怎么出/出什么/买啥/build/items/gear; augments: 海克斯/强化符文/augments), other words are ignored, so `剑魔该出什么装备`, `aatrox build pls`, and `剑魔带什么海克斯好` work. Follow-ups without a champion reuse the previous one, unless they contain `换`/`switch` or an unrecognized English word, which is treated as an unknown name (`换Nobody`, `UnknownChampion 出装`). Unknown Chinese names in a follow-up cannot be detected and may reuse the previous champion. Ambiguous aliases, multiple champions, both topics at once, runes/synergy/matchup words (`对线`, `vs`), lanes, counters, ranked, and normal ARAM clarify rather than guess. Wording without a topic keyword, such as `what should aatrox rush`, still clarifies. Mayhem never calls an LLM, so no scoped LLM prompt or real-LLM behavior is claimed as tested.

Examples: `剑魔怎么出`, `铁男买啥`, `石头人装备`, `小黄毛出装`, `EZ augments`. `剑魔海克斯` → `那装备呢` keeps Aatrox and changes to builds; `剑魔怎么出` → `海克斯呢` changes to augments. `换光辉` changes the champion, keeping a clear topic. `那他呢` / `这个呢` require prior champion/topic. Fresh `出装呢` or `推荐一下` asks for missing information. Unknown new names never inherit a stale champion. Only the last ten messages count; a compact assistant marker can restore a validated champion/topic at the cap. The marker cannot override page mode. New chat and page switches clear context.

No matchup-specific Mayhem builds, normal rune pages, synergy, viability, or three-choice advice. Ranked intent behavior is otherwise retained.

## Source and contract

- Fixed public source: `https://op.gg/lol/modes/aram-mayhem/{catalog-slug}/build`; Chinese adds `/zh-cn`. No MCP ranked/normal-ARAM call is used.
- Cheerio parses rendered HTML, never executes upstream JavaScript. Identity checks require the expected canonical URL, HTML language and SSR root route. Only the root route is read from decoded Flight records; build content comes from semantic HTML tables, so nested Flight references do not lose items.
- Captions identify `SummonerSpells Table`, `SkillOrder Table`, `Items Table` (starter), `Boots Table`, and `Builds Table` (core). Required tables, headers, rows, cells, tooltip/image completeness, names, trusted image identity paths, skill order and sequence arrows are checked. A missing section or malformed entry fails the build rather than presenting a partial option. Exact duplicate rows from desktop/mobile tables are deduplicated; distinct options keep source order. This narrow observed layout contract may need updates when OP.GG changes. Completely removed upstream entries with no remaining structural evidence cannot be detected.
- Separate strict `mayhem_build` contract: explicit mode, champion, locale, source URL, retrieval time, spells, starter, boots, core options, skill priorities and level orders. No fake lane, sample, runes or win rates. Source identity is checked again at the recommendation boundary.
- OP.GG lists recommendations, not guaranteed optimal builds; actual augments may affect choices. There is no verified popularity or win-rate ordering for builds. Each core row is a separate sequence, never merged. Source play counts, win rates and normal rune pages are absent and remain absent.
- Actual localized image `alt` names are displayed as escaped React text. Item IDs stay intact, including Mayhem-specific IDs such as snapshot Hubris `126697`. No Data Dragon guesses or upstream HTML rendering; this card is deliberately text-only.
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

Offline unit/API/render tests use real aliases and the deterministic intent path, mock data only, and assert zero ranked/LLM calls for Mayhem and page mismatches. They cover the exact English regression, Chinese slang, vagueness, ambiguity, context/topic changes, capped history, reset, mode conflicts/negation, localized source parsing, malformed sources, cache isolation, cancellation, escaped rendering, navigation, and continued full augment rendering. API tests also verify mode validation and prevent a mocked LLM from changing ranked scope.

Opt-in live adapter tests fetch Aatrox and Lux builds, and Aatrox/Ezreal/Lux augments, in both locales, printing URLs/times/data without ephemeral item/count expectations. The portable production HTTP smoke builds on the existing auth cookie protocol with a random temporary password, no real secrets or LLM key. It refuses `.env*` files, chooses a free localhost port, verifies unauthenticated rejection and both authenticated pages, reproduces the original bug and Chinese aliases/followups, checks conflicts/vague requests and ordinary ranked lane clarification, then stops its own server. It uses real OP.GG, not mocked API responses. It does not verify the login form or real-LLM ranked builds.

No Playwright or browser visual validation. Manual review remains necessary for responsive layout, keyboard/composer interaction, page switching/new chat, language selection, and long full augment lists.
