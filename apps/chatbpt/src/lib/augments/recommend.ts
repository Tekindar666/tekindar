import type { Catalog } from "../champions/catalog";
import type { Locale } from "../i18n/locales";
import type { Intent } from "../intent/parse";
import { augmentDataSchema, type AugmentData, type AugmentResponse } from "./contract";
import { augmentSourceUrl } from "./source";
import { augmentText } from "./text";

export type GetAugments = (
  championId: number,
  locale: Locale,
  signal?: AbortSignal,
) => Promise<AugmentData>;

export async function recommendAugments(
  intent: Intent,
  locale: Locale,
  catalog: Catalog,
  getAugments: GetAugments,
  signal?: AbortSignal,
): Promise<AugmentResponse> {
  const t = augmentText[locale];
  const champion = intent.championId === null ? null : catalog.byId.get(intent.championId);
  const base: AugmentResponse = {
    type: "augment_rankings",
    mode: "mayhem",
    status: "needs_clarification",
    champion: champion
      ? {
          id: champion.id,
          english_name: champion.name,
          display_name: locale === "en" ? champion.name : champion.zhName,
        }
      : null,
    ranking: null,
    message: t.ask,
    limitations: [],
  };
  if (!champion) return base;
  try {
    const ranking = augmentDataSchema.parse(await getAugments(champion.id, locale, signal));
    if (
      ranking.champion_id !== champion.id ||
      ranking.locale !== locale ||
      ranking.source_url !== augmentSourceUrl(champion.opggSlug, locale)
    )
      throw new Error("Wrong ranking source.");
    return {
      ...base,
      status: "ok",
      ranking,
      message: t.title(base.champion!.display_name),
      limitations: [
        t.rule,
        t.limitation(ranking.excluded.incomplete, ranking.excluded.unsupported),
      ],
    };
  } catch {
    return { ...base, status: "insufficient_data", message: t.unavailable };
  }
}
