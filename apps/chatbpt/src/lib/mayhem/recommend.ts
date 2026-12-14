import type { AgentRequest } from "../agent/contract";
import { recommendAugments, type GetAugments } from "../augments/recommend";
import type { Catalog } from "../champions/catalog";
import type { Locale } from "../i18n/locales";
import { parseMessage, routeAugmentConversation } from "../intent/parse";
import {
  mayhemBuildDataSchema,
  type MayhemBuildData,
  type MayhemBuildResponse,
  type ModeClarification,
} from "./contract";
import { modeSignals, resolveMayhemIntent } from "./intent";
import { mayhemBuildUrl } from "./source";

export type GetMayhemBuild = (
  id: number,
  locale: Locale,
  signal?: AbortSignal,
) => Promise<MayhemBuildData>;
export function mayhemPageGuidance(locale: Locale): ModeClarification {
  return {
    type: "mode_clarification",
    mode: "ranked",
    status: "needs_clarification",
    href: "/mayhem",
    limitations: [],
    message:
      locale === "zh-CN"
        ? "这里是排位页面。请到海克斯大乱斗页面查询出装或强化符文。"
        : "This is the ranked page. Use the ARAM Mayhem page for Mayhem builds or augments.",
  };
}

export async function routePageMode(
  request: AgentRequest,
  catalog: Catalog,
  deps: { getAugments: GetAugments; getMayhemBuild?: GetMayhemBuild },
  signal?: AbortSignal,
) {
  const mode = request.mode ?? "ranked";
  const locale = request.locale ?? "zh-CN";
  const zh = locale === "zh-CN";
  const latest = request.messages.at(-1)!.content;
  const modes = modeSignals(latest);
  const parsed = parseMessage(latest, catalog);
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
      parsed.augments ||
      routeAugmentConversation(request.messages, catalog).intent
    )
      return mayhemPageGuidance(locale);
    if (modes.aram || modes.normalAram)
      return clarify(
        zh
          ? "普通大乱斗不等于海克斯大乱斗；本站不提供普通大乱斗数据。这里仅支持排位。"
          : "Normal ARAM is not Mayhem. Normal ARAM data is not supported; this page supports ranked only.",
      );
    return null;
  }
  if (modes.ranked)
    return clarify(
      zh
        ? "此页仅支持海克斯大乱斗。排位问题请到排位页面；若有模式冲突，请明确模式。"
        : "This page supports ARAM Mayhem only. For ranked, use the ranked page; please clarify conflicting modes.",
      "/",
    );
  if (modes.normalAram)
    return clarify(
      zh
        ? "普通大乱斗不等于海克斯大乱斗。你要问海克斯大乱斗吗？本站没有普通大乱斗数据。"
        : "Normal ARAM is not Mayhem. Did you mean ARAM Mayhem? Normal ARAM data is not supported.",
    );
  const intent = resolveMayhemIntent(request.messages, catalog);
  if (!intent.valid || intent.championId === null || !intent.topic)
    return clarify(
      zh
        ? "请明确一个英雄，以及要查海克斯大乱斗出装还是强化符文排名。仅支持通用出装，不提供对局专属、协同或三选一建议。"
        : "Please name one champion and choose a Mayhem build or augment ranking. Only general builds are supported, not matchup, synergy or three-choice advice.",
    );
  if (intent.topic === "augments")
    return recommendAugments(
      { mode: "augments", championId: intent.championId, opponentId: null, position: null },
      locale,
      catalog,
      deps.getAugments,
      signal,
    );
  const champion = catalog.byId.get(intent.championId)!;
  const base: MayhemBuildResponse = {
    type: "mayhem_build",
    mode: "mayhem",
    status: "insufficient_data",
    champion: {
      id: champion.id,
      english_name: champion.name,
      display_name: zh ? champion.zhName : champion.name,
    },
    build: null,
    message: zh
      ? "海克斯大乱斗出装数据暂不可用；不会改用排位数据。"
      : "Mayhem build data is unavailable; ranked data will not be substituted.",
    limitations: [
      zh
        ? "OP.GG 列出的海克斯大乱斗方案，保持来源顺序，并非最高胜率或最热门排名。方案不保证最优，实际强化符文可能影响选择。来源未提供场次、胜率或常规符文页。"
        : "OP.GG listed Mayhem build options in source order, not a most-played or highest-win-rate ranking. These are recommendations, not guaranteed optimal builds; actual augments may affect your choices. The source provides no play counts, win rates or normal rune page.",
    ],
  };
  try {
    if (!deps.getMayhemBuild) throw new Error("Missing Mayhem source.");
    const build = mayhemBuildDataSchema.parse(
      await deps.getMayhemBuild(champion.id, locale, signal),
    );
    if (
      build.champion_id !== champion.id ||
      build.locale !== locale ||
      build.source_url !== mayhemBuildUrl(champion.opggSlug, locale)
    )
      throw new Error("Wrong build source.");
    return {
      ...base,
      status: "ok" as const,
      build,
      message: zh
        ? `${champion.zhName} — 海克斯大乱斗出装`
        : `${champion.name} — ARAM Mayhem build options`,
    };
  } catch {
    return base;
  }
}
