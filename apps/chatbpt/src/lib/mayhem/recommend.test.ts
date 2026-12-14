import { describe, expect, it, vi } from "vitest";
import { agentRequestSchema, canSummarize, type ChatMessage } from "../agent/contract";
import { formatResponse } from "../chat/format-response";
import { DDRAGON_CDN } from "../ddragon/icons";
import { recommend, type RecommendDeps } from "../picks/recommend";
import { mayhemAugmentsSchema, mayhemResponseSchema, type MayhemResponse } from "./contract";
import type { AgentResponse } from "../agent/contract";
import { augmentData, buildData, catalog, iconSet } from "./fixtures/data";
import { topAugments } from "./recommend";

const messages = (...texts: string[]): ChatMessage[] =>
  texts.map((content) => ({ role: "user", content }));
const unused = () =>
  vi.fn(async () => {
    throw new Error("Unexpected dependency");
  });
function dependencies() {
  return {
    getMayhemBuild: vi.fn<RecommendDeps["getMayhemBuild"]>(async (id, locale) =>
      buildData(id, locale),
    ),
    getAugments: vi.fn<RecommendDeps["getAugments"]>(async (id, locale) => augmentData(id, locale)),
    getIcons: vi.fn<RecommendDeps["getIcons"]>(async () => iconSet),
    getRankedPool: unused(),
    getMatchups: unused(),
    getLaneMatchups: unused(),
    getLaneMeta: unused(),
    getDifficulties: unused(),
    getMainPositions: unused(),
    getBuild: unused(),
    parseIntent: unused(),
  } satisfies RecommendDeps;
}
const down = async () => {
  throw new Error("down");
};
const MAYHEM_DEPS = new Set(["getMayhemBuild", "getAugments", "getIcons"]);
async function run(
  texts: string[],
  mode: "ranked" | "mayhem" = "mayhem",
  deps = dependencies(),
  locale: "en" | "zh-CN" = "en",
) {
  const result = await recommend(
    {
      messages: messages(...texts),
      mode,
      locale,
      player: { game_name: "Test", tag_line: "EUW", region: "EUW" },
    },
    deps,
    catalog,
  );
  for (const [key, dep] of Object.entries(deps))
    if (!MAYHEM_DEPS.has(key)) expect(dep, key).not.toHaveBeenCalled();
  return { ...result, deps };
}
async function answered(texts: string[], id: number) {
  const { response, deps } = await run(texts);
  expect(response).toMatchObject({
    type: "mayhem_recommendation",
    mode: "mayhem",
    status: "ok",
    champion: { id },
  });
  expect(deps.getMayhemBuild).toHaveBeenCalledExactlyOnceWith(id, "en", undefined);
  expect(deps.getAugments).toHaveBeenCalledExactlyOnceWith(id, "en", undefined);
  return mayhem(response);
}
function mayhem(response: AgentResponse): MayhemResponse {
  if (response.type !== "mayhem_recommendation") throw new Error("Expected a Mayhem reply.");
  return response;
}
async function clarified(texts: string[], pattern: RegExp, mode: "ranked" | "mayhem" = "mayhem") {
  const { response, deps } = await run(texts, mode);
  expect(response).toMatchObject({ type: "mode_clarification", status: "needs_clarification" });
  expect(response.message).toMatch(pattern);
  for (const dep of Object.values(deps)) expect(dep).not.toHaveBeenCalled();
  return response;
}

describe("page mode boundary", () => {
  it("fixes the exact reported regression in both page scopes, with zero ranked calls", async () => {
    const prompt = "whats best build for aatrox in aram mayhem";
    const ranked = await clarified([prompt], /ARAM Mayhem page/, "ranked");
    expect(ranked).toMatchObject({ mode: "ranked", href: "/mayhem" });
    const response = await answered([prompt], 266);
    expect(response.build?.core[0].map((item) => item.name)).toContain("Hubris");
    expect(JSON.stringify(response)).not.toContain('"position"');
    expect(canSummarize(response)).toBe(false);
  });
  it("keeps ranked-page Mayhem guidance and the normal-ARAM notice", async () => {
    await clarified(["剑魔海克斯"], /ARAM Mayhem page/, "ranked");
    await clarified(["剑魔大乱斗出装"], /Normal ARAM is not Mayhem/, "ranked");
  });
  it("rejects arbitrary API modes, retains omitted-mode ranked compatibility", async () => {
    expect(
      agentRequestSchema.safeParse({ mode: "aram", messages: messages("build") }).success,
    ).toBe(false);
    const deps = dependencies();
    const { response } = await recommend(
      { messages: messages("Aatrox mayhem build") },
      deps,
      catalog,
    );
    expect(response).toMatchObject({ mode: "ranked", href: "/mayhem" });
    for (const dep of Object.values(deps)) expect(dep).not.toHaveBeenCalled();
  });
});

describe("champion-only Mayhem intent", () => {
  it("answers the user's reported conversation for Ezreal every turn", async () => {
    const turns = ["ez 大乱斗怎么出", "符文怎么选", "ez符文怎么选", "英雄伊泽瑞尔符文怎么选"];
    for (let index = 1; index <= turns.length; index++) await answered(turns.slice(0, index), 81);
  });
  it.each([
    ["ez", 81],
    ["ez 怎么玩", 81],
    ["剑魔推荐一下", 266],
    ["aatrox?", 266],
    ["剑魔怎么出", 266],
    ["铁男买啥", 82],
    ["石头人装备", 54],
    ["石头装备", 54],
    ["小黄毛出装", 81],
    ["eZ build", 81],
    ["AATROX 出装", 266],
    ["剑魔海克斯", 266],
    ["光辉强化符文", 99],
    ["剑魔符文", 266],
    ["剑魔该出什么装备", 266],
    ["剑魔带什么海克斯好", 266],
    ["aatrox build pls", 266],
    ["give me aatrox items", 266],
    ["剑魔大乱斗出装", 266],
    ["aatrox aram build", 266],
    ["Aatrox mayhem aram build", 266],
    ["剑魔海克斯出装", 266],
    ["不要排位，我问的是海克斯大乱斗剑魔出装", 266],
  ])("vague or mixed prompt: %s", async (prompt, id) => {
    const response = await answered([prompt], id);
    expect(response.limitations.join(" ")).not.toMatch(/matchup-/);
  });
  it.each([
    ["剑魔对线", 266],
    ["剑魔连招", 266],
    ["Aatrox vs tanks", 266],
    ["aatrox counter build", 266],
    ["剑魔上单", 266],
  ])("answers lane/matchup/combo wording with general data and a note: %s", async (prompt, id) => {
    const response = await answered([prompt], id);
    expect(response.limitations[0]).toMatch(/general Mayhem data/);
  });
  it.each([
    [["剑魔海克斯", "那装备呢"], 266],
    [["剑魔怎么出", "海克斯呢"], 266],
    [["剑魔", "那他呢"], 266],
    [["剑魔", "这个呢"], 266],
    [["剑魔", "what about items"], 266],
    [["剑魔", "推荐一下"], 266],
    [["剑魔怎么出", "换光辉"], 99],
    [["剑魔", "换光辉", "那装备呢"], 99],
    [["剑魔", "剑魔排位", "那海克斯大乱斗呢"], 266],
  ])("follow-ups reuse the latest champion: %s", async (history, id) => {
    await answered(history, id);
  });
  it("keeps the champion through a capped assistant reply, but not a new chat", async () => {
    const initial = await answered(["剑魔海克斯"], 266);
    const marker = formatResponse(initial, "en");
    expect(marker).not.toMatch(/topic/);
    const deps = dependencies();
    const { response } = await recommend(
      {
        mode: "mayhem",
        messages: [{ role: "assistant", content: marker }, ...messages("那装备呢")],
        locale: "en",
      },
      deps,
      catalog,
    );
    expect(response).toMatchObject({ type: "mayhem_recommendation", champion: { id: 266 } });
    await clarified(["那装备呢"], /Which champion\?/);
  });
});

describe("reason-specific clarifications", () => {
  it.each([
    [["推荐一下"], /Which champion\?/],
    [["出装呢"], /Which champion\?/],
    [["电耗子"], /could mean (Kennen, Zeri|Zeri, Kennen)/],
    [["电耗子出装"], /could mean/],
    [["剑魔光辉"], /several champions \((Aatrox, Lux|Lux, Aatrox)\)/],
    [["剑魔 vs 光辉"], /several champions/],
    [["剑魔排位"], /ARAM Mayhem only/],
    [["Aatrox ranked build"], /ARAM Mayhem only/],
    [["剑魔普通大乱斗"], /Normal ARAM is not Mayhem/],
    [["Aatrox normal aram build"], /Normal ARAM is not Mayhem/],
    [["Aatrox classic aram build"], /Normal ARAM is not Mayhem/],
    [["Nobody出装"], /didn't recognize/],
    [["剑魔", "换Nobody"], /didn't recognize/],
    [["剑魔", "what about Nobody"], /didn't recognize/],
    [["剑魔", "电耗子"], /could mean/],
    [["剑魔", "换Nobody", "那出装呢"], /Which champion\?/],
  ])("%s", async (history, pattern) => {
    const response = await clarified(history, pattern);
    expect(response.message).not.toMatch(/build or augment ranking/);
  });
  it("localizes reasons", async () => {
    const deps = dependencies();
    const { response } = await run(["剑魔光辉"], "mayhem", deps, "zh-CN");
    expect(response.message).toMatch(/多位英雄（(亚托克斯、拉克丝|拉克丝、亚托克斯)）/);
    expect((await run(["电耗子"], "mayhem", dependencies(), "zh-CN")).response.message).toMatch(
      /可能指/,
    );
  });
  it("links ranked questions back to the ranked page", async () => {
    expect(await clarified(["剑魔排位"], /ranked page/)).toMatchObject({ href: "/" });
  });
});

describe("combined response", () => {
  it("fetches build, augments and icons in parallel and returns one strict reply", async () => {
    const deps = dependencies();
    const gate = Promise.withResolvers<void>();
    deps.getMayhemBuild.mockImplementation(async (id, locale) => {
      await gate.promise;
      return buildData(id, locale);
    });
    const pending = recommend(
      { mode: "mayhem", messages: messages("剑魔"), locale: "en" },
      deps,
      catalog,
    );
    await vi.waitFor(() => expect(deps.getAugments).toHaveBeenCalled());
    expect(deps.getIcons).toHaveBeenCalled();
    gate.resolve();
    const { response } = await pending;
    expect(mayhemResponseSchema.safeParse(response).success).toBe(true);
  });
  it("returns the top 10 per rarity with totals, in rank order", async () => {
    const response = await answered(["ez"], 81);
    const full = augmentData();
    for (const rarity of ["silver", "gold", "prismatic"] as const) {
      expect(response.augments!.groups[rarity]).toEqual(full.groups[rarity].slice(0, 10));
      expect(response.augments!.totals[rarity]).toBe(full.groups[rarity].length);
    }
    expect(response.augments!.totals).toEqual({ silver: 49, gold: 79, prismatic: 58 });
    expect(response.limitations.join(" ")).toMatch(/top 10 per rarity/);
    expect(response.limitations.join(" ")).toMatch(/37 entries/);
  });
  it("keeps short groups and rejects inconsistent slices", () => {
    const full = augmentData();
    const short = topAugments({
      ...full,
      groups: { ...full.groups, gold: full.groups.gold.slice(0, 3) },
    });
    expect(short.groups.gold).toHaveLength(3);
    expect(short.totals.gold).toBe(3);
    expect(mayhemAugmentsSchema.safeParse(short).success).toBe(true);
    for (const invalid of [
      { ...short, totals: { ...short.totals, gold: 4 } },
      { ...short, groups: { ...short.groups, silver: short.groups.silver.toReversed() } },
      { ...short, groups: { ...short.groups, silver: full.groups.silver.slice(0, 11) } },
      { ...short, source_url: "https://evil.test/" },
    ])
      expect(mayhemAugmentsSchema.safeParse(invalid).success).toBe(false);
  });
  it.each([
    ["build", "getMayhemBuild", /build could not be verified/],
    ["augments", "getAugments", /Augment rankings could not be verified/],
  ] as const)("shows the other source when %s fails", async (missing, dep, note) => {
    const deps = dependencies();
    deps[dep].mockRejectedValue(new Error("upstream"));
    const { response } = await run(["剑魔"], "mayhem", deps);
    expect(response).toMatchObject({ status: "ok", [missing]: null });
    expect(mayhem(response)[missing === "build" ? "augments" : "build"]).not.toBeNull();
    expect(response.limitations.join(" ")).toMatch(note);
  });
  it("returns insufficient data when both sources fail or have the wrong identity", async () => {
    const cases: [RecommendDeps["getMayhemBuild"], RecommendDeps["getAugments"]][] = [
      [down, down],
      [
        async () => ({ ...buildData(), champion_id: 99 }),
        async () => ({ ...augmentData(266), locale: "zh-CN" }),
      ],
      [
        async () => ({
          ...buildData(),
          source_url: "https://op.gg/lol/modes/aram-mayhem/lux/build",
        }),
        async () => augmentData(99),
      ],
    ];
    for (const [getBuild, getAugments] of cases) {
      const deps = dependencies();
      deps.getMayhemBuild.mockImplementation(getBuild);
      deps.getAugments.mockImplementation(getAugments);
      const { response } = await run(["剑魔"], "mayhem", deps);
      expect(response).toMatchObject({
        type: "mayhem_recommendation",
        status: "insufficient_data",
        build: null,
        augments: null,
      });
      expect(response.message).toMatch(/Ranked data is never substituted/);
    }
  });
});

describe("build icons", () => {
  it("resolves known portrait, spells and items from Data Dragon; Mayhem-only items stay text", async () => {
    const response = await answered(["剑魔"], 266);
    expect(response.portrait).toBe(`${DDRAGON_CDN}/16.23.1/img/champion/Aatrox.png`);
    const [flash, mark] = response.build!.spells[0];
    expect(flash.icon).toBe(`${DDRAGON_CDN}/16.23.1/img/spell/SummonerFlash.png`);
    expect(mark.icon).toBe(`${DDRAGON_CDN}/16.23.1/img/spell/SummonerSnowball.png`);
    const [dirk, hubris] = response.build!.core[0];
    expect(dirk.icon).toBe(`${DDRAGON_CDN}/16.23.1/img/item/3134.png`);
    expect(hubris).toMatchObject({ id: "126697", name: "Hubris", icon: null });
    const icons = JSON.stringify(response).match(/https:\/\/[^"]+\.png/g) ?? [];
    for (const icon of icons) expect(icon.startsWith(`${DDRAGON_CDN}/`)).toBe(true);
    expect(JSON.stringify(response)).not.toContain("opgg-static");
  });
  it("falls back to text only when the icon set fails, without failing the answer", async () => {
    const deps = dependencies();
    deps.getIcons.mockRejectedValue(new Error("ddragon down"));
    const { response } = await run(["剑魔"], "mayhem", deps);
    expect(response).toMatchObject({ status: "ok", portrait: null });
    expect(JSON.stringify(response)).not.toContain(DDRAGON_CDN);
  });
  it("rejects icon URLs outside Data Dragon", async () => {
    const response = await answered(["剑魔"], 266);
    expect(
      mayhemResponseSchema.safeParse({ ...response, portrait: "https://evil.test/a.png" }).success,
    ).toBe(false);
  });
});
