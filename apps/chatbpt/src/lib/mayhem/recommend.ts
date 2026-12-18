import type { AgentRequest } from "../agent/contract";
import { RARITIES, augmentDataSchema, type AugmentData } from "../augments/contract";

type Rarity = (typeof RARITIES)[number];
import { augmentSourceUrl } from "../augments/source";
import { augmentText } from "../augments/text";
import type { Catalog, Champion } from "../champions/catalog";
import { iconResolver, type IconResolver, type IconSet } from "../ddragon/icons";
import type { Locale } from "../i18n/locales";
import { parseMessage, routeAugmentConversation } from "../intent/parse";
import {
  MAYHEM_AUGMENTS_PER_RARITY,
  mayhemBuildDataSchema,
  mayhemResponseSchema,
  type MayhemAugments,
  type MayhemBuild,
  type MayhemBuildData,
  type MayhemResponse,
  type ModeClarification,
} from "./contract";
import { modeSignals, resolveMayhemIntent } from "./intent";
import { mayhemBuildUrl } from "./source";

export type GetMayhemBuild = (
  id: number,
  locale: Locale,
  signal?: AbortSignal,
) => Promise<MayhemBuildData>;
export type GetAugments = (
  championId: number,
  locale: Locale,
  signal?: AbortSignal,
) => Promise<AugmentData>;
export type MayhemDeps = {
  getAugments: GetAugments;
  getMayhemBuild: GetMayhemBuild;
  getIcons: () => Promise<IconSet>;
};

const text = {
  en: {
    rankedGuidance:
      "This is the ranked page. Use the ARAM Mayhem page for Mayhem builds and augments.",
    normalAramOnRanked:
      "Normal ARAM is not Mayhem. Normal ARAM data is not supported; this page supports ranked only.",
    rankedOnMayhem: "This page covers ARAM Mayhem only. For ranked questions, use the ranked page.",
    normalAram:
      "Normal ARAM is not Mayhem, and normal ARAM data is not supported. Ask without “normal ARAM” for the Mayhem build and augments.",
    noChampion: "Which champion? Name one champion to see its ARAM Mayhem build and augments.",
    unknown:
      "I didn't recognize that champion name, so I won't reuse the previous champion. Please use the official name or a common nickname.",
    ambiguous: (names: string) => `That name could mean ${names}. Which one?`,
    multiple: (names: string) =>
      `You mentioned several champions (${names}). I can show one at a time — which one?`,
    title: (name: string) => `${name} — ARAM Mayhem build & augments`,
    unavailable:
      "Insufficient data: neither OP.GG's Mayhem build nor its augment rankings could be verified. Ranked data is never substituted. Please retry later.",
    buildUnavailable:
      "The Mayhem build could not be verified right now, so only augment rankings are shown. Ranked data is never substituted.",
    augmentsUnavailable:
      "Augment rankings could not be verified right now, so only the Mayhem build is shown.",
    buildNote:
      "Build: OP.GG's listed Mayhem options in source order, not a most-played or highest-win-rate ranking. They are recommendations, not guaranteed optimal; your actual augments may change the best choice. The source gives no play counts, win rates or normal rune page.",
    matchupNote:
      "This is general Mayhem data for the champion; it is not matchup-, lane- or combo-specific.",
    top: (n: number) => `Augments: the top ${n} per rarity are shown.`,
    and: ", ",
  },
  "zh-CN": {
    rankedGuidance: "这里是排位页面。请到海克斯大乱斗页面查询出装和强化符文。",
    normalAramOnRanked: "普通大乱斗不等于海克斯大乱斗；本站不提供普通大乱斗数据。这里仅支持排位。",
    rankedOnMayhem: "此页仅支持海克斯大乱斗。排位问题请到排位页面。",
    normalAram:
      "普通大乱斗不等于海克斯大乱斗，本站没有普通大乱斗数据。去掉“普通大乱斗”即可查询海克斯大乱斗出装和强化符文。",
    noChampion: "想查哪位英雄？请给出一个英雄名，我会显示它的海克斯大乱斗出装和强化符文。",
    unknown: "没认出这个英雄名，为避免误用不会沿用上一位英雄。请使用正式名称或常见别名。",
    ambiguous: (names: string) => `这个名称可能指 ${names}，你指的是哪一位？`,
    multiple: (names: string) => `你提到了多位英雄（${names}），一次只能查一位，请选一个。`,
    title: (name: string) => `${name} — 海克斯大乱斗出装与强化符文`,
    unavailable:
      "数据不足：暂时无法验证 OP.GG 的海克斯大乱斗出装和强化符文排行，不会改用排位数据。请稍后重试。",
    buildUnavailable: "暂时无法验证海克斯大乱斗出装，仅显示强化符文排行；不会改用排位数据。",
    augmentsUnavailable: "暂时无法验证强化符文排行，仅显示海克斯大乱斗出装。",
    buildNote:
      "出装：OP.GG 列出的海克斯大乱斗方案，保持来源顺序，并非最热门或最高胜率排名。方案不保证最优，实际拿到的强化符文可能改变选择。来源未提供场次、胜率或常规符文页。",
    matchupNote: "以上为该英雄的通用海克斯大乱斗数据，并非针对对线、对局或连招。",
    top: (n: number) => `强化符文：每种稀有度仅显示前 ${n} 名。`,
    and: "、",
  },
};

export function mayhemPageGuidance(locale: Locale): ModeClarification {
  return {
    type: "mode_clarification",
    mode: "ranked",
    status: "needs_clarification",
    href: "/mayhem",
    limitations: [],
    message: text[locale].rankedGuidance,
  };
}

const settle = <T>(promise: Promise<T>) =>
  promise.then(
    (value) => ({ ok: true as const, value }),
    () => ({ ok: false as const }),
  );

export function topAugments(ranking: AugmentData): MayhemAugments {
  const top = (rarity: Rarity) => ranking.groups[rarity].slice(0, MAYHEM_AUGMENTS_PER_RARITY);
  const { silver, gold, prismatic } = ranking.groups;
  return {
    champion_id: ranking.champion_id,
    locale: ranking.locale,
    source_url: ranking.source_url,
    retrieved_at: ranking.retrieved_at,
    groups: { silver: top("silver"), gold: top("gold"), prismatic: top("prismatic") },
    totals: { silver: silver.length, gold: gold.length, prismatic: prismatic.length },
    excluded: ranking.excluded,
  };
}

/** Data Dragon icons where the ID is known; Mayhem-only or unknown entries stay text-only. */
export function withIcons(build: MayhemBuildData, icons: IconResolver): MayhemBuild {
  const items = (options: MayhemBuildData["core"]) =>
    options.map((option) =>
      option.map((entry) => ({
        ...entry,
        icon: icons.item(/^\d+$/.test(entry.id) ? Number(entry.id) : null),
      })),
    );
  return {
    ...build,
    spells: build.spells.map((option) =>
      option.map((entry) => ({ ...entry, icon: icons.spellByName(entry.id) })),
    ),
    starter: items(build.starter),
    boots: items(build.boots),
    core: items(build.core),
  };
}

export async function routePageMode(
  request: AgentRequest,
  catalog: Catalog,
  deps: MayhemDeps,
  signal?: AbortSignal,
) {
  const mode = request.mode ?? "ranked";
  const locale = request.locale ?? "zh-CN";
  const t = text[locale];
  const latest = request.messages.at(-1)!.content;
  const modes = modeSignals(latest);
  const clarify = (message: string, href: ModeClarification["href"] = null): ModeClarification => ({
    type: "mode_clarification",
    mode,
    status: "needs_clarification",
    message,
    href,
    limitations: [],
  });
  if (mode === "ranked") {
    if (
      modes.mayhem ||
      parseMessage(latest, catalog).augments ||
      routeAugmentConversation(request.messages, catalog).intent
    )
      return mayhemPageGuidance(locale);
    if (modes.aram || modes.normalAram) return clarify(t.normalAramOnRanked);
    return null;
  }
  if (modes.ranked) return clarify(t.rankedOnMayhem, "/");
  if (modes.normalAram) return clarify(t.normalAram);
  const label = (champion: Champion) => (locale === "en" ? champion.name : champion.zhName);
  const names = (ids: number[]) => ids.map((id) => label(catalog.byId.get(id)!)).join(t.and);
  const intent = resolveMayhemIntent(request.messages, catalog);
  switch (intent.kind) {
    case "no_champion":
      return clarify(t.noChampion);
    case "unknown":
      return clarify(t.unknown);
    case "ambiguous":
      return clarify(t.ambiguous(names(intent.ids)));
    case "multiple":
      return clarify(t.multiple(names(intent.ids)));
  }
  return answer(catalog.byId.get(intent.championId)!, intent.matchupNote, locale, deps, signal);
}

async function answer(
  champion: Champion,
  matchupNote: boolean,
  locale: Locale,
  deps: MayhemDeps,
  signal?: AbortSignal,
): Promise<MayhemResponse> {
  const t = text[locale];
  const [build, ranking, icons] = await Promise.all([
    settle(
      deps.getMayhemBuild(champion.id, locale, signal).then((data) => {
        const parsed = mayhemBuildDataSchema.parse(data);
        if (
          parsed.champion_id !== champion.id ||
          parsed.locale !== locale ||
          parsed.source_url !== mayhemBuildUrl(champion.opggSlug, locale)
        )
          throw new Error("Wrong build source.");
        return parsed;
      }),
    ),
    settle(
      deps.getAugments(champion.id, locale, signal).then((data) => {
        const parsed = augmentDataSchema.parse(data);
        if (
          parsed.champion_id !== champion.id ||
          parsed.locale !== locale ||
          parsed.source_url !== augmentSourceUrl(champion.opggSlug, locale)
        )
          throw new Error("Wrong augment source.");
        return parsed;
      }),
    ),
    settle(deps.getIcons()),
  ]);
  const resolve = iconResolver(icons.ok ? icons.value : null);
  const a = augmentText[locale];
  const augments = ranking.ok ? topAugments(ranking.value) : null;
  const ok = build.ok || augments !== null;
  return mayhemResponseSchema.parse({
    type: "mayhem_recommendation",
    mode: "mayhem",
    status: ok ? "ok" : "insufficient_data",
    champion: {
      id: champion.id,
      english_name: champion.name,
      display_name: locale === "en" ? champion.name : champion.zhName,
    },
    portrait: resolve.champion(champion.id),
    build: build.ok ? withIcons(build.value, resolve) : null,
    augments,
    message: ok ? t.title(locale === "en" ? champion.name : champion.zhName) : t.unavailable,
    limitations: ok
      ? [
          ...(matchupNote ? [t.matchupNote] : []),
          ...(build.ok ? [t.buildNote] : [t.buildUnavailable]),
          ...(augments
            ? [
                t.top(MAYHEM_AUGMENTS_PER_RARITY),
                a.rule,
                a.limitation(augments.excluded.incomplete, augments.excluded.unsupported),
              ]
            : [t.augmentsUnavailable]),
        ]
      : [],
  });
}
