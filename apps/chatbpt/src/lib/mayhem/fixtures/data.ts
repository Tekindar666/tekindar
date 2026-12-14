import { readFileSync } from "node:fs";
import { parseCatalog } from "../../champions/catalog";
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
