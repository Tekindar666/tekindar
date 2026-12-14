import { readFileSync } from "node:fs";
import { augmentDataSchema, type AugmentData } from "../../augments/contract";
import { page } from "../../augments/fixtures/page";
import { augmentSourceUrl, parseAugmentPage } from "../../augments/source";
import { parseCatalog } from "../../champions/catalog";
import type { IconSet } from "../../ddragon/icons";
import type { Locale } from "../../i18n/locales";
import { mayhemBuildDataSchema } from "../contract";
import { mayhemBuildUrl, parseMayhemBuildPage } from "../source";

export const catalog = parseCatalog(
  readFileSync(".agents/skills/chinese-champion-aliases/SKILL.md", "utf8"),
);
export const html = (locale: Locale = "en") =>
  readFileSync(`src/lib/mayhem/fixtures/aatrox-${locale === "en" ? "en" : "zh"}.html`, "utf8");
export function buildData(id = 266, locale: Locale = "en") {
  return mayhemBuildDataSchema.parse({
    mode: "mayhem",
    champion_id: id,
    locale,
    source_url: mayhemBuildUrl(catalog.byId.get(id)!.opggSlug, locale),
    retrieved_at: "2026-12-13T00:00:00.000Z",
    ...parseMayhemBuildPage(html(locale), "aatrox", locale),
  });
}

export function augmentData(id = 81, locale: Locale = "en"): AugmentData {
  return augmentDataSchema.parse({
    champion_id: id,
    locale,
    source_url: augmentSourceUrl(catalog.byId.get(id)!.opggSlug, locale),
    retrieved_at: "2026-12-13T00:00:00.000Z",
    ...parseAugmentPage(page(), "ezreal", "en"),
  });
}

export const iconSet: IconSet = {
  version: "16.23.1",
  items: new Set([1001, 1036, 3133, 3134, 2517, 6610, 3111]),
  spells: new Map(),
  spellNames: new Map([
    ["SummonerFlash", "SummonerFlash.png"],
    ["SummonerSnowball", "SummonerSnowball.png"],
  ]),
  runes: new Map(),
  champions: new Map([
    [266, "Aatrox.png"],
    [81, "Ezreal.png"],
    [99, "Lux.png"],
  ]),
};
