import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { parseCatalog } from "../champions/catalog";
import { resolveIntent, routeAugmentConversation } from "../intent/parse";
import { recommend, type RecommendDeps } from "../picks/recommend";
import type { AugmentData } from "./contract";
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
    getMayhemBuild: unused(),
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

describe("ranked-page augment routing (sends to the Mayhem page)", () => {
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
    const guidance = await recommend({ messages: messages("EZ augments") }, deps(), catalog);
    expect(guidance.response).toMatchObject({ type: "mode_clarification", href: "/mayhem" });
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
