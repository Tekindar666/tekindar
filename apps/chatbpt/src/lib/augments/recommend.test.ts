import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { agentResponseSchema, canSummarize, MAX_ASSISTANT_MESSAGE_LENGTH } from "../agent/contract";
import { parseCatalog } from "../champions/catalog";
import { formatResponse } from "../chat/format-response";
import { resolveIntent, routeAugmentConversation } from "../intent/parse";
import { recommend, type RecommendDeps } from "../picks/recommend";
import { augmentResponseSchema, type AugmentData } from "./contract";
import { augmentSourceUrl, parseAugmentPage } from "./source";
import { page } from "./fixtures/page";
import { AUGMENT_CONTEXT_PREFIX } from "./text";
import type { ChatMessage } from "../agent/contract";

const catalog = parseCatalog(
  readFileSync(".agents/skills/chinese-champion-aliases/SKILL.md", "utf8"),
);
const messages = (...texts: string[]): ChatMessage[] =>
  texts.map((content) => ({ role: "user", content }));
const ranking = (id = 81, locale: "en" | "zh-CN" = "en"): AugmentData => ({
  champion_id: id,
  locale,
  source_url: augmentSourceUrl(catalog.byId.get(id)!.opggSlug, locale),
  retrieved_at: "2026-12-13T00:00:00.000Z",
  ...parseAugmentPage(page(), "ezreal", "en"),
});
const unused = () =>
  vi.fn(async () => {
    throw new Error("Must not be called for augments");
  });
function deps() {
  return {
    getAugments: vi.fn<RecommendDeps["getAugments"]>(async (id, locale) => ranking(id, locale)),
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

describe("Mayhem intent and isolation", () => {
  it.each(["EZ 海克斯推荐", "Ezreal mayhem augments", "推荐伊泽瑞尔的海克斯", "EZ 强化符文推荐"])(
    "resolves %s without an LLM",
    (text) => {
      expect(resolveIntent(messages(text), catalog)).toMatchObject({
        needsLlm: false,
        intent: { mode: "augments", championId: 81, position: null, opponentId: null },
      });
    },
  );
  it.each(["拉克丝呢", "what about Lux?", "Lux", "and Lux?"])(
    "keeps a short follow-up in augment context: %s",
    (text) => {
      expect(resolveIntent(messages("EZ 海克斯推荐", text), catalog)).toMatchObject({
        needsLlm: false,
        intent: { mode: "augments", championId: 99 },
      });
    },
  );
  it.each(["电耗子海克斯推荐", "UnknownChampion augments", "EZ Lux augments", "海克斯推荐"])(
    "asks for clarification on %s",
    async (text) => {
      const d = deps();
      const result = await recommend(
        { mode: "mayhem", messages: messages(text), locale: "en" },
        d,
        catalog,
      );
      expect(result.response).toMatchObject({
        type: "mode_clarification",
        mode: "mayhem",
        status: "needs_clarification",
      });
      expect(result.timings.llm).toBe(false);
      for (const dep of Object.values(d)) expect(dep).not.toHaveBeenCalled();
    },
  );
  it("retains augment context when the message cap drops the original user prompt", () => {
    const history: ChatMessage[] = [
      {
        role: "assistant",
        content: AUGMENT_CONTEXT_PREFIX + "Ezreal — ARAM Mayhem augment rankings",
      },
      ...messages("拉克丝呢"),
    ];
    expect(resolveIntent(history, catalog).intent).toMatchObject({
      mode: "augments",
      championId: 99,
    });
    expect(
      resolveIntent([...history, ...messages("counter mid")], catalog).intent.opponentId,
    ).toBeNull();
    expect(
      routeAugmentConversation([...history, ...messages("Lux build")], catalog).otherMessages,
    ).toEqual(messages("Lux build"));
  });
  it("does not reuse the old champion for an unknown follow-up", () => {
    expect(
      resolveIntent(messages("EZ augments", "Nobody呢"), catalog).intent.championId,
    ).toBeNull();
  });
  it("excludes augment turns and their replies from later build and counter context", async () => {
    const history: ChatMessage[] = [
      ...messages("EZ augments"),
      { role: "assistant", content: "Ezreal — Mayhem rankings" },
      ...messages("拉克丝呢"),
      { role: "assistant", content: "Lux — Mayhem rankings" },
      ...messages("Aatrox build top"),
    ];
    expect(routeAugmentConversation(history, catalog).otherMessages).toEqual(
      messages("Aatrox build top"),
    );
    const d = deps();
    await recommend({ messages: history }, d, catalog);
    expect(d.parseIntent).toHaveBeenCalledWith(
      expect.objectContaining({ messages: messages("Aatrox build top") }),
      undefined,
    );
    expect(d.getAugments).not.toHaveBeenCalled();
    expect(resolveIntent(messages("EZ augments", "counter Lux mid"), catalog).intent).toEqual({
      mode: "counter",
      championId: null,
      opponentId: 99,
      position: "mid",
    });
    expect(
      resolveIntent(messages("EZ augments", "counter mid"), catalog).intent.opponentId,
    ).toBeNull();
    expect(
      resolveIntent(messages("EZ augments", "mid blind pick", "Lux呢"), catalog).intent.mode,
    ).not.toBe("augments");
    expect(resolveIntent(messages("EZ augments", "hello"), catalog).intent.mode).not.toBe(
      "augments",
    );
  });
});

describe("Mayhem response contract", () => {
  it("returns all groups without player, lane, icon, LLM, or summary work; context stays short", async () => {
    const d = deps();
    const result = await recommend(
      {
        mode: "mayhem",
        messages: messages("EZ augments"),
        locale: "en",
        player: { game_name: "Player", tag_line: "EUW", region: "EUW" },
      },
      d,
      catalog,
    );
    expect(d.getAugments).toHaveBeenCalledWith(81, "en", undefined);
    for (const [key, dep] of Object.entries(d))
      if (key !== "getAugments") expect(dep).not.toHaveBeenCalled();
    expect(result.response).toMatchObject({
      type: "augment_rankings",
      status: "ok",
      champion: { id: 81 },
    });
    expect(agentResponseSchema.safeParse(result.response).success).toBe(true);
    expect(canSummarize(result.response)).toBe(false);
    expect(formatResponse(result.response, "en").length).toBeLessThan(MAX_ASSISTANT_MESSAGE_LENGTH);
    expect(result.response.limitations.join(" ")).toMatch(/37 entries/);
  });
  it("localizes the reply and passes locale and cancellation through", async () => {
    const d = deps();
    const signal = new AbortController().signal;
    const { response } = await recommend(
      { mode: "mayhem", messages: messages("推荐拉克丝的海克斯"), locale: "zh-CN" },
      d,
      catalog,
      signal,
    );
    expect(d.getAugments).toHaveBeenCalledWith(99, "zh-CN", signal);
    expect(response.message).toContain("拉克丝");
    expect(response.limitations.join(" ")).toContain("并非完整列表");
  });
  it("returns honest insufficient-data replies for outages or invalid injected results", async () => {
    for (const data of [
      null,
      { ...ranking(), champion_id: 99 },
      { ...ranking(), locale: "zh-CN" as const },
      { ...ranking(), source_url: augmentSourceUrl("lux", "en") },
      { ...ranking(), groups: { silver: [], gold: [], prismatic: [] } },
    ]) {
      const d = deps();
      d.getAugments.mockImplementation(async () => {
        if (data === null) throw new Error("upstream failure");
        return data;
      });
      const { response } = await recommend(
        { mode: "mayhem", messages: messages("EZ augments"), locale: "en" },
        d,
        catalog,
      );
      expect(response).toMatchObject({ status: "insufficient_data", ranking: null });
      expect(response.message).toContain("Insufficient data");
    }
  });
  it("rejects invalid status, source URLs, duplicate IDs, unknown tiers, and unsorted groups", () => {
    const response = {
      type: "augment_rankings",
      mode: "mayhem",
      status: "ok",
      champion: { id: 81, english_name: "Ezreal", display_name: "Ezreal" },
      ranking: ranking(),
      message: "Mayhem",
      limitations: [],
    };
    expect(augmentResponseSchema.safeParse(response).success).toBe(true);
    const entry = ranking().groups.silver[0];
    for (const invalid of [
      { ...response, champion: null },
      { ...response, ranking: null },
      { ...response, status: "needs_clarification" },
      { ...response, ranking: { ...ranking(), source_url: "https://evil.test/" } },
      {
        ...response,
        ranking: { ...ranking(), groups: { ...ranking().groups, silver: [entry, entry] } },
      },
      {
        ...response,
        ranking: { ...ranking(), groups: { ...ranking().groups, silver: [{ ...entry, tier: 6 }] } },
      },
      {
        ...response,
        ranking: {
          ...ranking(),
          groups: { ...ranking().groups, silver: ranking().groups.silver.toReversed() },
        },
      },
    ])
      expect(augmentResponseSchema.safeParse(invalid).success).toBe(false);
  });
});
