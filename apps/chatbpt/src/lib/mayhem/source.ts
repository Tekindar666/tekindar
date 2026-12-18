import { load } from "cheerio";
import type { Catalog } from "../champions/catalog";
import type { Locale } from "../i18n/locales";
import { TtlCache } from "../opgg/cache";
import { abortable, readPage } from "./fetch";
import { mayhemBuildDataSchema, type MayhemBuildData } from "./contract";

const MAX_BYTES = 4 * 1024 * 1024;
const unique = <T>(values: T[]): T[] => [
  ...new Map(values.map((value) => [JSON.stringify(value), value])).values(),
];
export function mayhemBuildUrl(slug: string, locale: Locale) {
  if (!/^[a-z0-9]+$/.test(slug)) throw new Error("Invalid champion slug.");
  return `https://op.gg/${locale === "zh-CN" ? "zh-cn/" : ""}lol/modes/aram-mayhem/${slug}/build`;
}

export function parseMayhemBuildPage(html: string, slug: string, locale: Locale) {
  if (Buffer.byteLength(html) > MAX_BYTES) throw new Error("Page too large.");
  const $ = load(html);
  const canonical = $('link[rel="canonical"]');
  if (
    $("html").attr("lang") !== (locale === "zh-CN" ? "zh-cn" : "en") ||
    canonical.length !== 1 ||
    canonical.attr("href") !== mayhemBuildUrl(slug, locale)
  )
    throw new Error("Wrong source page or locale.");
  const chunks = $("script")
    .toArray()
    .flatMap((script) => {
      const match = $(script)
        .text()
        .match(/^self\.__next_f\.push\(\[1,("(?:\\.|[^"\\])*")\]\);?$/);
      if (!match) return [];
      const chunk: unknown = JSON.parse(match[1]);
      if (typeof chunk !== "string") throw new Error("Invalid SSR chunk.");
      return [chunk];
    });
  const routes = chunks
    .join("")
    .split("\n")
    .flatMap((line) => {
      const match = line.match(/^[a-f0-9]+:(\{.*)$/);
      if (!match) return [];
      try {
        const value: unknown = JSON.parse(match[1]);
        return value && typeof value === "object" && "c" in value ? [value.c] : [];
      } catch {
        return [];
      }
    });
  if (
    routes.length !== 1 ||
    JSON.stringify(routes[0]) !==
      JSON.stringify(new URL(mayhemBuildUrl(slug, locale)).pathname.split("/"))
  )
    throw new Error("Wrong SSR route.");
  const rows = (caption: string) => {
    const tables = $("table").filter(
      (_, table) => $(table).children("caption").text().trim() === caption,
    );
    if (!tables.length) throw new Error(`Missing ${caption}.`);
    return tables.toArray().flatMap((table) => {
      if ($(table).find("thead th").length !== 1) throw new Error("Unexpected columns.");
      const entries = $(table).find("tbody > tr").toArray();
      if (!entries.length) throw new Error("Missing rows.");
      return entries.map((row) => {
        const cells = $(row).children("td");
        if (
          cells.length !== 1 ||
          cells
            .find("[data-dynamic-tooltip-id]")
            .toArray()
            .some((el) => $(el).find("img").length !== 1)
        )
          throw new Error("Incomplete row.");
        return cells;
      });
    });
  };
  const entries = (caption: string, kind: "item" | "spell", min: number, max: number) =>
    unique(
      rows(caption).map((cell) => {
        const images = cell.find("img").toArray();
        if (images.length < min || images.length > max) throw new Error("Incomplete entries.");
        if (caption === "Builds Table" && cell.find("svg").length !== images.length - 1)
          throw new Error("Incomplete build sequence.");
        return images.map((img) => {
          const name = $(img).attr("alt")?.trim();
          const src = $(img).attr("src") ?? "";
          const match = src.match(
            /^https:\/\/opgg-static\.akamaized\.net\/meta\/images\/lol\/[0-9.]+\/(item|spell)\/([A-Za-z0-9]+)\.png(?:\?.*)?$/,
          );
          if (!name || !match || match[1] !== kind || (kind === "item" && !/^\d+$/.test(match[2])))
            throw new Error("Invalid entry.");
          return { id: match[2], name };
        });
      }),
    );
  const skills = unique(
    rows("SkillOrder Table").map((cell) => {
      const priority = cell
        .find("img")
        .toArray()
        .map((img) => {
          if (!$(img).attr("alt")?.trim()) throw new Error("Missing skill name.");
          return $(img).siblings("strong").text().trim();
        });
      const all = cell
        .find("strong")
        .toArray()
        .map((el) => $(el).text().trim());
      if (
        new Set(priority).size !== priority.length ||
        all.slice(0, priority.length).join() !== priority.join()
      )
        throw new Error("Invalid skills.");
      return { priority, order: all.slice(priority.length) };
    }),
  );
  return {
    spells: entries("SummonerSpells Table", "spell", 2, 2),
    starter: entries("Items Table", "item", 1, 10),
    boots: entries("Boots Table", "item", 1, 1),
    core: entries("Builds Table", "item", 3, 10),
    skills,
  };
}

export function createMayhemBuildSource(
  catalog: Catalog,
  {
    fetchPage = fetch,
    cache = new TtlCache(),
    now = () => new Date(),
    timeoutMs = 15_000,
    maxBytes = MAX_BYTES,
  }: {
    fetchPage?: typeof fetch;
    cache?: TtlCache;
    now?: () => Date;
    timeoutMs?: number;
    maxBytes?: number;
  } = {},
) {
  return async (
    championId: number,
    locale: Locale,
    signal?: AbortSignal,
  ): Promise<MayhemBuildData> => {
    signal?.throwIfAborted();
    const champion = catalog.byId.get(championId);
    if (!champion) throw new Error("Unknown champion.");
    const url = mayhemBuildUrl(champion.opggSlug, locale);
    const pending = cache.get(
      `mayhem:build:${championId}:${locale}`,
      6 * 60 * 60 * 1000,
      async () => {
        const timeout = AbortSignal.timeout(timeoutMs);
        const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
        const response = await abortable(
          fetchPage(url, { signal: combined, redirect: "error", cache: "no-store" }),
          combined,
        );
        if (response.url && response.url !== url) {
          await response.body?.cancel();
          throw new Error("Unexpected source URL.");
        }
        const html = await readPage(response, combined, maxBytes);
        combined.throwIfAborted();
        return mayhemBuildDataSchema.parse({
          mode: "mayhem",
          champion_id: championId,
          locale,
          source_url: url,
          retrieved_at: now().toISOString(),
          ...parseMayhemBuildPage(html, champion.opggSlug, locale),
        });
      },
    );
    return signal ? abortable(pending, signal) : pending;
  };
}
