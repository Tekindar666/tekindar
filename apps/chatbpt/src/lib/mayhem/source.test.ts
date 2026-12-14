import { load } from "cheerio";
import { describe, expect, it, vi } from "vitest";
import { TtlCache } from "../opgg/cache";
import { createAugmentSource } from "../augments/source";
import { page as augmentPage } from "../augments/fixtures/page";
import { catalog, html, buildData } from "./fixtures/data";
import { createMayhemBuildSource, parseMayhemBuildPage } from "./source";
import { mayhemBuildDataSchema } from "./contract";

const response = (body: string) => new Response(body, { headers: { "content-type": "text/html" } });
const mutated = (change: (document: ReturnType<typeof load>) => void) => {
  const $ = load(html());
  change($);
  return $.html();
};
const table = (caption: string) => `table:has(caption:contains("${caption}"))`;

describe("actual rendered OP.GG Mayhem tables", () => {
  it("preserves listed rows, nested entries, Mayhem item IDs and source order without invented stats", () => {
    const data = buildData();
    expect(data.spells.map((row) => row.map((x) => x.name))).toEqual([
      ["Flash", "Mark"],
      ["Flash", "Ghost"],
    ]);
    expect(data.skills[0].priority).toEqual(["Q", "E", "W"]);
    expect(data.starter[0].map((x) => x.name)).toEqual([
      "Boots",
      "Long Sword",
      "Caulfield's Warhammer",
    ]);
    expect(data.core[0].map((x) => x.name)).toEqual([
      "Serrated Dirk",
      "Hubris",
      "Endless Hunger",
      "Sundered Sky",
    ]);
    expect(data.core[0][1].id).toBe("126697");
    expect(data.core).toHaveLength(4);
    expect(data.core[1].map((x) => x.name)).toEqual([
      "Spear of Shojin",
      "Sundered Sky",
      "Death's Dance",
    ]);
    const extra = parseMayhemBuildPage(
      html().replace("</body>", "<p>99% win rate 99999 games runes</p></body>"),
      "aatrox",
      "en",
    );
    expect(extra).toEqual(parseMayhemBuildPage(html(), "aatrox", "en"));
    expect(JSON.stringify(data)).not.toMatch(/win_rate|games|runes|position/);
  });
  it("uses actual localized source names", () => {
    const data = buildData(266, "zh-CN");
    expect(data.spells[0][0].name).toBe("闪现");
    expect(data.core.flat().some((item) => /\p{Script=Han}/u.test(item.name))).toBe(true);
  });
  it("deduplicates identical mobile/desktop tables without losing distinct spell alternatives", () => {
    const duplicated = mutated(($) => {
      $("body").append($("table").clone());
    });
    expect(parseMayhemBuildPage(duplicated, "aatrox", "en")).toEqual(
      parseMayhemBuildPage(html(), "aatrox", "en"),
    );
  });
  const invalidPages: Array<[string, () => string]> = [
    ["wrong mode", (): string => html().replace("aram-mayhem", "aram")],
    ["wrong champion", () => html().replace("/aatrox/", "/lux/")],
    [
      "wrong SSR route with correct canonical",
      () =>
        mutated(($) => {
          $("script").text($("script").text().replace("aatrox", "lux"));
        }),
    ],
    [
      "missing SSR identity",
      () =>
        mutated(($) => {
          $("script").remove();
        }),
    ],
    ["wrong locale", () => html().replace('lang="en"', 'lang="zh-cn"')],
    [
      "missing section",
      () =>
        mutated(($) => {
          $(table("Boots Table")).remove();
        }),
    ],
    [
      "missing column",
      () =>
        mutated(($) => {
          $(table("Items Table")).find("th").remove();
        }),
    ],
    [
      "missing row",
      () =>
        mutated(($) => {
          $(table("Items Table")).find("tbody").empty();
        }),
    ],
    [
      "partial item",
      () =>
        mutated(($) => {
          $(table("Builds Table")).find("img").first().remove();
        }),
    ],
    [
      "partial spell",
      () =>
        mutated(($) => {
          $(table("SummonerSpells Table")).first().find("img").first().remove();
        }),
    ],
    [
      "missing name",
      () =>
        mutated(($) => {
          $(table("Items Table")).find("img").first().removeAttr("alt");
        }),
    ],
    [
      "untrusted image",
      (): string => html().replaceAll("opgg-static.akamaized.net", "evil.example"),
    ],
    ["malformed page", () => "<html><table><tr><td>missing everything"],
    [
      "duplicate identity",
      () =>
        mutated(($) => {
          $("head").append($("link").clone());
        }),
    ],
  ];
  it.each(invalidPages)("fails closed: %s", (_, make) => {
    expect(() => parseMayhemBuildPage(make(), "aatrox", "en")).toThrow();
  });
  it("rejects partial skill order and unknown fields in the typed contract", () => {
    const data = buildData();
    expect(mayhemBuildDataSchema.safeParse({ ...data, games: 100 }).success).toBe(false);
    expect(
      mayhemBuildDataSchema.safeParse({
        ...data,
        skills: [{ priority: ["Q", "E", "W"], order: ["Q"] }],
      }).success,
    ).toBe(false);
  });
});

describe("bounded fetch and resource-separated cache", () => {
  it("caches by champion, locale and resource", async () => {
    const cache = new TtlCache();
    const fetchPage = vi.fn<typeof fetch>(async (url) => {
      const u = url instanceof Request ? url.url : url.toString();
      if (u.endsWith("/augments")) return response(augmentPage());
      return response(
        html(u.includes("zh-cn") ? "zh-CN" : "en").replaceAll(
          "aatrox",
          u.includes("/lux/") ? "lux" : "aatrox",
        ),
      );
    });
    const source = createMayhemBuildSource(catalog, { fetchPage, cache });
    await source(266, "en");
    await source(266, "en");
    await source(266, "zh-CN");
    await source(99, "en");
    await createAugmentSource(catalog, { fetchPage, cache })(81, "en");
    expect(fetchPage).toHaveBeenCalledTimes(4);
    expect(fetchPage).toHaveBeenCalledWith(
      "https://op.gg/lol/modes/aram-mayhem/aatrox/build",
      expect.objectContaining({ redirect: "error", cache: "no-store" }),
    );
  });
  it("rejects unknown champions, HTTP errors, wrong types, oversized pages and redirect identities", async () => {
    const wrongUrl = response(html());
    Object.defineProperty(wrongUrl, "url", { value: "https://evil.example/" });
    for (const reply of [
      new Response("denied", { status: 403 }),
      new Response("{}", { headers: { "content-type": "application/json" } }),
      response("x".repeat(500)),
      wrongUrl,
    ]) {
      const source = createMayhemBuildSource(catalog, {
        fetchPage: vi.fn(async () => reply),
        maxBytes: 100,
      });
      await expect(source(266, "en")).rejects.toThrow();
    }
    const fetchPage = vi.fn<typeof fetch>();
    await expect(createMayhemBuildSource(catalog, { fetchPage })(999999, "en")).rejects.toThrow();
    expect(fetchPage).not.toHaveBeenCalled();
  });
  it("cancels hung fetches and response streams, and rejects already-aborted callers", async () => {
    const hanging = vi.fn<typeof fetch>(() => new Promise(() => {}));
    await expect(
      createMayhemBuildSource(catalog, { fetchPage: hanging, timeoutMs: 10 })(266, "en"),
    ).rejects.toThrow();
    const cancel = vi.fn();
    const stream = new ReadableStream({ cancel });
    await expect(
      createMayhemBuildSource(catalog, {
        fetchPage: vi.fn(
          async () => new Response(stream, { headers: { "content-type": "text/html" } }),
        ),
        timeoutMs: 10,
      })(266, "en"),
    ).rejects.toThrow();
    expect(cancel).toHaveBeenCalled();
    const controller = new AbortController();
    controller.abort();
    await expect(
      createMayhemBuildSource(catalog, { fetchPage: hanging })(266, "en", controller.signal),
    ).rejects.toThrow();
    expect(hanging).toHaveBeenCalledTimes(1);
  });
  it("does not cache invalid source results", async () => {
    const fetchPage = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(response("bad"))
      .mockResolvedValueOnce(response(html()));
    const source = createMayhemBuildSource(catalog, { fetchPage });
    await expect(source(266, "en")).rejects.toThrow();
    await expect(source(266, "en")).resolves.toMatchObject({ mode: "mayhem", champion_id: 266 });
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });
});
