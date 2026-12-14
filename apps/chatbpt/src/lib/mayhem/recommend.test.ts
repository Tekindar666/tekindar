import { describe, expect, it, vi } from "vitest";
import { agentRequestSchema, canSummarize, type ChatMessage } from "../agent/contract";
import { formatResponse } from "../chat/format-response";
import { recommend, type RecommendDeps } from "../picks/recommend";
import { augmentSourceUrl } from "../augments/source";
import { catalog, buildData } from "./fixtures/data";

const messages = (...texts: string[]): ChatMessage[] =>
  texts.map((content) => ({ role: "user", content }));
const unused = () =>
  vi.fn(async () => {
    throw new Error("Unexpected dependency");
  });
function dependencies() {
  return {
    getMayhemBuild: vi.fn(async (id, locale) => buildData(id, locale)),
    getAugments: vi.fn(async (id, locale) => ({
      champion_id: id,
      locale,
      source_url: augmentSourceUrl(catalog.byId.get(id)!.opggSlug, locale),
      retrieved_at: "2026-12-13T00:00:00.000Z",
      groups: {
        silver: [{ id: 1, name: "Verified fixture", tier: 0 as const, popularity: 1 }],
        gold: [],
        prismatic: [],
      },
      excluded: { incomplete: 0, unsupported: 0 },
    })),
    getRankedPool: unused(),
    getMatchups: unused(),
    getLaneMatchups: unused(),
    getLaneMeta: unused(),
    getDifficulties: unused(),
    getMainPositions: unused(),
    getBuild: unused(),
    getIcons: unused(),
    parseIntent: unused(),
  } satisfies RecommendDeps;
}
async function run(texts: string[], mode: "ranked" | "mayhem" = "mayhem") {
  const deps = dependencies();
  const result = await recommend(
    {
      messages: messages(...texts),
      mode,
      locale: "en",
      player: { game_name: "Test", tag_line: "EUW", region: "EUW" },
    },
    deps,
    catalog,
  );
  for (const [key, dep] of Object.entries(deps))
    if (key !== "getAugments" && key !== "getMayhemBuild") expect(dep, key).not.toHaveBeenCalled();
  return { ...result, deps };
}

describe("page mode and deterministic intent path", () => {
  it("fixes the exact reported regression in both page scopes, with zero ranked calls", async () => {
    const prompt = "whats best build for aatrox in aram mayhem";
    const ranked = await run([prompt], "ranked");
    expect(ranked.response).toMatchObject({
      type: "mode_clarification",
      mode: "ranked",
      href: "/mayhem",
    });
    expect(ranked.deps.getMayhemBuild).not.toHaveBeenCalled();
    const mayhem = await run([prompt]);
    expect(mayhem.response).toMatchObject({
      type: "mayhem_build",
      mode: "mayhem",
      status: "ok",
      champion: { id: 266 },
    });
    expect(mayhem.deps.getMayhemBuild).toHaveBeenCalledExactlyOnceWith(266, "en", undefined);
    expect(mayhem.deps.getAugments).not.toHaveBeenCalled();
    expect(JSON.stringify(mayhem.response)).not.toContain('"position"');
    expect(canSummarize(mayhem.response)).toBe(false);
  });
  it.each([
    ["剑魔怎么出", 266],
    ["铁男买啥", 82],
    ["石头人装备", 54],
    ["石头装备", 54],
    ["小黄毛出装", 81],
    ["eZ build", 81],
    ["光辉 BUILD", 99],
    ["AATROX 出装", 266],
  ])("build aliases: %s", async (prompt, id) => {
    const { response, deps } = await run([prompt]);
    expect(response).toMatchObject({
      type: "mayhem_build",
      mode: "mayhem",
      status: "ok",
      champion: { id },
    });
    expect(deps.getMayhemBuild).toHaveBeenCalledExactlyOnceWith(id, "en", undefined);
    expect(deps.getAugments).not.toHaveBeenCalled();
  });
  it.each([
    ["剑魔海克斯", 266],
    ["铁男海克斯", 82],
    ["石头人 augments", 54],
    ["小黄毛海克斯", 81],
    ["Ez AUGMENTS", 81],
    ["光辉强化符文", 99],
  ])("augment aliases: %s", async (prompt, id) => {
    const { response, deps } = await run([prompt]);
    expect(response).toMatchObject({
      type: "augment_rankings",
      mode: "mayhem",
      status: "ok",
      champion: { id },
    });
    expect(deps.getAugments).toHaveBeenCalledExactlyOnceWith(id, "en", undefined);
    expect(deps.getMayhemBuild).not.toHaveBeenCalled();
  });
  it.each([
    "出装呢",
    "推荐一下",
    "电耗子出装",
    "Nobody build",
    "剑魔光辉出装",
    "那他呢",
    "这个呢",
    "怎么出",
    "剑魔海克斯出装",
    "剑魔符文",
    "剑魔对线出装",
    "Aatrox build against Lux",
  ])("clarifies without data: %s", async (prompt) => {
    const { response, deps } = await run([prompt]);
    expect(response.status).toBe("needs_clarification");
    for (const dep of Object.values(deps)) expect(dep).not.toHaveBeenCalled();
  });
  it.each([
    [["剑魔海克斯", "那装备呢"], 266, "mayhem_build"],
    [["剑魔怎么出", "海克斯呢"], 266, "augment_rankings"],
    [["剑魔怎么出", "换光辉"], 99, "mayhem_build"],
    [["剑魔海克斯", "换光辉"], 99, "augment_rankings"],
    [["剑魔海克斯", "怎么出"], 266, "mayhem_build"],
    [["剑魔怎么出", "那他呢"], 266, "mayhem_build"],
    [["剑魔海克斯", "这个呢"], 266, "augment_rankings"],
  ] as const)("context: %s", async (history, id, type) => {
    const { response } = await run([...history]);
    expect(response).toMatchObject({ type, status: "ok", champion: { id } });
  });
  it.each(["换Nobody", "电耗子海克斯", "UnknownChampion 出装", "剑魔光辉装备", "推荐一下"])(
    "never reuses a stale champion: %s",
    async (prompt) => {
      const { response, deps } = await run(["剑魔怎么出", prompt]);
      expect(response.status).toBe("needs_clarification");
      expect(deps.getMayhemBuild).not.toHaveBeenCalled();
      expect(deps.getAugments).not.toHaveBeenCalled();
    },
  );
  it.each([
    "Aatrox ranked build",
    "剑魔排位出装",
    "Aatrox normal aram build",
    "剑魔普通大乱斗装备",
    "Aatrox mayhem ranked build",
    "Aatrox classic aram build",
  ])("mode conflicts never fetch: %s", async (prompt) => {
    const { response, deps } = await run([prompt]);
    expect(response.status).toBe("needs_clarification");
    for (const dep of Object.values(deps)) expect(dep).not.toHaveBeenCalled();
  });
  it.each([
    ["剑魔该出什么装备", 266, "mayhem_build"],
    ["剑魔出什么", 266, "mayhem_build"],
    ["剑魔大乱斗出装", 266, "mayhem_build"],
    ["剑魔玩法出装推荐一下", 266, "mayhem_build"],
    ["石头人买什么", 54, "mayhem_build"],
    ["aatrox build pls", 266, "mayhem_build"],
    ["give me aatrox items", 266, "mayhem_build"],
    ["what should aatrox build first in aram", 266, "mayhem_build"],
    ["Aatrox mayhem aram build", 266, "mayhem_build"],
    ["剑魔带什么海克斯好", 266, "augment_rankings"],
    ["小黄毛大乱斗海克斯怎么选", 81, "augment_rankings"],
    ["best augments for ez pls", 81, "augment_rankings"],
  ] as const)("ignores extra words once champion and topic are clear: %s", async (prompt, id, type) => {
    const { response } = await run([prompt]);
    expect(response).toMatchObject({ type, status: "ok", champion: { id } });
  });
  it.each([
    [["剑魔海克斯", "该出什么装备"], 266, "mayhem_build"],
    [["剑魔海克斯", "what about items"], 266, "mayhem_build"],
    [["剑魔怎么出", "大乱斗海克斯呢"], 266, "augment_rankings"],
  ] as const)("loose follow-ups keep the champion: %s", async (history, id, type) => {
    const { response } = await run([...history]);
    expect(response).toMatchObject({ type, status: "ok", champion: { id } });
  });
  it("still answers bare ARAM on the ranked page with the normal-ARAM notice", async () => {
    const { response } = await run(["剑魔大乱斗出装"], "ranked");
    expect(response).toMatchObject({ type: "mode_clarification", mode: "ranked" });
  });
  it("handles a negated ranked request, not a substring trap", async () => {
    const { response } = await run(["不要排位，我问的是海克斯大乱斗剑魔出装"]);
    expect(response).toMatchObject({ type: "mayhem_build", champion: { id: 266 }, status: "ok" });
  });
  it("keeps context through a capped assistant reply, but not a new chat", async () => {
    const initial = await run(["剑魔海克斯"]);
    const history: ChatMessage[] = [
      { role: "assistant", content: formatResponse(initial.response, "en") },
      ...messages("那装备呢"),
    ];
    const deps = dependencies();
    const { response } = await recommend(
      { mode: "mayhem", messages: history, locale: "en" },
      deps,
      catalog,
    );
    expect(response).toMatchObject({ type: "mayhem_build", status: "ok", champion: { id: 266 } });
    expect((await run(["那装备呢"])).response.status).toBe("needs_clarification");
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
  it("rejects invalid injected source identity without ranked fallback", async () => {
    for (const data of [
      { ...buildData(), champion_id: 99 },
      { ...buildData(), source_url: "https://op.gg/lol/modes/aram-mayhem/lux/build" },
      { ...buildData(), locale: "zh-CN" as const },
    ]) {
      const deps = dependencies();
      deps.getMayhemBuild.mockResolvedValue(data);
      const { response } = await recommend(
        { mode: "mayhem", messages: messages("剑魔出装"), locale: "en" },
        deps,
        catalog,
      );
      expect(response).toMatchObject({
        type: "mayhem_build",
        status: "insufficient_data",
        build: null,
      });
      expect(deps.getBuild).not.toHaveBeenCalled();
    }
  });
});
