import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { parseCatalog } from "../champions/catalog";
import { TtlCache } from "../opgg/cache";
import { createAugmentSource, parseAugmentPage, augmentSourceUrl } from "./source";
import { page, rows } from "./fixtures/page";

const catalog = parseCatalog(
  readFileSync(".agents/skills/chinese-champion-aliases/SKILL.md", "utf8"),
);
const response = (html = page()) =>
  new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
const row = { id: 1, name: "Augment", tier: 0, popular: 1, rarity: 1 };

describe("OP.GG Mayhem SSR adapter", () => {
  it("keeps every complete entry from the real snapshot and all source tiers", () => {
    const result = parseAugmentPage(page(), "ezreal", "en");
    expect(Object.values(result.groups).map((group) => group.length)).toEqual([49, 79, 58]);
    expect(result.excluded).toEqual({ incomplete: 37, unsupported: 0 });
    expect(
      new Set(
        Object.values(result.groups)
          .flat()
          .map((entry) => entry.tier),
      ),
    ).toEqual(new Set([0, 1, 2, 3, 4, 5]));
    expect(result.groups.gold[0]).toMatchObject({ id: 3123, name: "Jeweled Bracelet", tier: 0 });
    expect(JSON.stringify(result)).not.toMatch(/performance|tooltip|win_rate/);
  });

  it("joins split chunks before decoding component JSON, without depending on component IDs", () => {
    const name =
      '珠光手镯 "quote" \\ newline\n<script>alert(1)</script> **bold** [link](javascript:x)';
    const data = [{ ...row, name }];
    const expected = parseAugmentPage(page({ data }), "ezreal", "en");
    for (const split of [1, 45, 104, 160, 180, 210, 250]) {
      expect(parseAugmentPage(page({ data, split, componentId: "a123" }), "ezreal", "en")).toEqual(
        expected,
      );
    }
    expect(expected.groups.silver[0].name).toBe(name);
  });

  it("maps rarity independently of tier and ranks ties by popularity then ID", () => {
    const data = [
      { ...row, id: 30, tier: 2, popular: 100 },
      { ...row, id: 20, popular: 3 },
      { ...row, id: 10, popular: 3 },
      { ...row, id: 5, popular: 1 },
      { ...row, id: 6, rarity: 4, tier: 5 },
      { ...row, id: 7, rarity: 8, tier: 1 },
    ];
    const { groups } = parseAugmentPage(page({ data }), "ezreal", "en");
    expect(groups.silver.map((entry) => entry.id)).toEqual([10, 20, 5, 30]);
    expect(groups.gold[0].tier).toBe(5);
    expect(groups.prismatic[0].tier).toBe(1);
  });

  it("counts missing metadata and unsupported future values without inventing labels", () => {
    const data = [
      row,
      { id: 2, tier: 1, popular: 2 },
      { ...row, id: 3, rarity: 16 },
      { ...row, id: 4, tier: 6 },
      { ...row, id: 5, name: " " },
    ];
    const result = parseAugmentPage(page({ data }), "ezreal", "en");
    expect(result.excluded).toEqual({ incomplete: 2, unsupported: 2 });
    expect(result.groups.silver).toHaveLength(1);
  });

  it.each(
    [
      [],
      [{ ...row, tier: "OP" }],
      [{ ...row, popular: "3" }],
      [{ ...row, popular: -1 }],
      [{ ...row, name: 42 }],
      [{ ...row, rarity: "gold" }],
      [row, row],
      { rows },
    ].map((data) => [data]),
  )("fails closed on malformed or empty data: %j", (data) => {
    expect(() => parseAugmentPage(page({ data }), "ezreal", "en")).toThrow();
  });

  it("rejects a wrong champion, locale, mode, root fallback, missing chunks, or ambiguous component", () => {
    for (const html of [
      page({ slug: "lux" }),
      page({ locale: "zh-CN" }),
      page().replaceAll("aram-mayhem", "aram"),
      '<html lang="en"><head><link rel="canonical" href="https://op.gg/"/></head></html>',
      page().replaceAll("self.__next_f", "other"),
      page().replaceAll('\\"ezreal\\"', '\\"lux\\"'),
      page().replace("</body>", page()),
    ])
      expect(() => parseAugmentPage(html, "ezreal", "en")).toThrow();
    expect(() =>
      parseAugmentPage(page().replace('lang="en"', 'lang="zh-cn"'), "ezreal", "en"),
    ).toThrow();
  });
});

describe("bounded, cached source retrieval", () => {
  it("uses catalog slugs, locale-specific caches, timestamps, and no redirects", async () => {
    let clock = 0;
    const fetchPage = vi.fn<typeof fetch>(async (url) => {
      const chinese = (url instanceof Request ? url.url : url.toString()).includes("zh-cn");
      return response(
        page({
          locale: chinese ? "zh-CN" : "en",
          data: rows.map((entry) =>
            chinese && entry.id === 3123 ? { ...entry, name: "珠光手镯" } : entry,
          ),
        }),
      );
    });
    const source = createAugmentSource(catalog, {
      fetchPage,
      now: () => new Date("2026-12-13T00:00:00Z"),
      cache: new TtlCache(2000, () => clock),
    });
    const en = await source(81, "en");
    expect(await source(81, "en")).toBe(en);
    const zh = await source(81, "zh-CN");
    expect(zh.source_url).not.toBe(en.source_url);
    expect(zh.groups.gold[0].name).toBe("珠光手镯");
    expect(en.groups.gold[0].name).toBe("Jeweled Bracelet");
    expect(en.retrieved_at).toBe("2026-12-13T00:00:00.000Z");
    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(fetchPage).toHaveBeenCalledWith(
      augmentSourceUrl("ezreal", "en"),
      expect.objectContaining({
        redirect: "error",
        cache: "no-store",
        signal: expect.any(AbortSignal),
      }),
    );
    clock += 6 * 60 * 60 * 1000;
    await source(81, "en");
    expect(fetchPage).toHaveBeenCalledTimes(3);
    await expect(source(999999, "en")).rejects.toThrow("Unknown champion");
    expect(fetchPage).toHaveBeenCalledTimes(3);
    expect(catalog.byId.get(62)?.opggSlug).toBe("monkeyking");
    expect(catalog.byId.get(20)?.opggSlug).toBe("nunu");
    expect(catalog.byId.get(888)?.opggSlug).toBe("renata");
    expect(() => augmentSourceUrl("../evil", "en")).toThrow();
  });

  it("does not cache failures or all-excluded datasets", async () => {
    const fetchPage = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(new Response("unavailable", { status: 503 }))
      .mockResolvedValueOnce(response(page({ data: [{ id: 1, tier: 0, popular: 0 }] })))
      .mockImplementation(async () => response());
    const source = createAugmentSource(catalog, { fetchPage });
    for (let i = 0; i < 3; i++) await expect(source(81, "en")).rejects.toThrow();
    expect((await source(81, "en")).groups.gold).toHaveLength(79);
    expect(fetchPage).toHaveBeenCalledTimes(4);
  });

  it("rejects non-HTML, unexpected final URLs, and declared or streamed oversize responses", async () => {
    const wrongUrl = response();
    Object.defineProperty(wrongUrl, "url", { value: "https://op.gg/" });
    const oversized = response();
    oversized.headers.set("content-length", "9000000");
    for (const reply of [new Response(page()), wrongUrl, oversized, response()]) {
      const source = createAugmentSource(catalog, {
        fetchPage: vi.fn(async () => reply),
        maxBytes: 100,
      });
      await expect(source(81, "en")).rejects.toThrow();
    }
  });

  it("times out fetches and body streams and honors cancellation, including cache waiters", async () => {
    const never = vi.fn<typeof fetch>(() => new Promise(() => {}));
    await expect(
      createAugmentSource(catalog, { fetchPage: never, timeoutMs: 10 })(81, "en"),
    ).rejects.toMatchObject({ name: "TimeoutError" });
    const stream = new ReadableStream({ start() {} });
    const slowBody = vi.fn<typeof fetch>(
      async () => new Response(stream, { headers: { "content-type": "text/html" } }),
    );
    await expect(
      createAugmentSource(catalog, { fetchPage: slowBody, timeoutMs: 10 })(81, "en"),
    ).rejects.toMatchObject({ name: "TimeoutError" });
    const controller = new AbortController();
    const source = createAugmentSource(catalog, { fetchPage: never, timeoutMs: 100 });
    const first = source(81, "en", controller.signal);
    const waiter = new AbortController();
    const second = source(81, "en", waiter.signal);
    waiter.abort();
    await expect(second).rejects.toMatchObject({ name: "AbortError" });
    controller.abort();
    await expect(first).rejects.toMatchObject({ name: "AbortError" });
    await expect(source(81, "en", controller.signal)).rejects.toMatchObject({ name: "AbortError" });
  });
});
