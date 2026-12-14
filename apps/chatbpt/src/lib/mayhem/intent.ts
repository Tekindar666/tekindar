import type { ChatMessage } from "../agent/contract";
import type { Catalog } from "../champions/catalog";
import { matchChampionMentions, parseMessage } from "../intent/parse";

export type PageMode = "ranked" | "mayhem";
export type MayhemTopic = "build" | "augments";
export const MAYHEM_CONTEXT = "[Mayhem context] ";

const NORMAL_ARAM = /普通大乱斗|匹配大乱斗|\bnormal\s+aram\b|\bclassic\s+aram\b/g;
const MODE_WORDS = /海克斯大乱斗|\baram\s*:?\s*mayhem\b|\bmayhem\b|大乱斗|\baram\b/gi;

const positiveModes = (text: string) =>
  text
    .toLowerCase()
    .replace(
      /(?:不要|不是|不玩|不问|别用|\bnot\b|\bno\b)\s*(?:排位|ranked\b|普通大乱斗|normal aram\b)/g,
      "",
    );

export function modeSignals(text: string) {
  const positive = positiveModes(text);
  const normalAram = new RegExp(NORMAL_ARAM).test(positive);
  const rest = positive.replace(NORMAL_ARAM, " ");
  const mayhem = /\bmayhem\b|海克斯大乱斗/.test(rest);
  return {
    mayhem,
    normalAram,
    ranked: /\branked\b|排位|召唤师峡谷|summoner.?s rift/.test(rest),
    aram: !mayhem && /\baram\b|大乱斗/.test(rest),
  };
}

const BUILD_PHRASES = /怎么出|出什么|出啥|买啥|买什么|什么装备|\b(?:buy|gear)\b/i;
const UNSUPPORTED = /符文|天赋|runes?\b|synerg|协同|三选一|viab|能玩|对线|对面|\bvs\.?\b/i;
const FOLLOWUP = /^(?:那?(?:他|她|它|这个)呢|(?:what|how) about (?:him|her|it|this|that))[?？!！。]*$/i;
const SWITCH = /换|\bswitch\b/i;
// Only checked when no champion is named, so an unknown name is not answered with the previous one.
const FILLER = new Set(
  `what whats what's about how and the for his her him it its this that please pls plz me give
  show some best good should i buy get then now ok okay is are a an in on of to do does with my
  recommend recommended which also instead again so build builds item items gear augment augments`.split(
    /\s+/,
  ),
);
const hasUnknownWord = (text: string) =>
  (text.match(/[a-z][a-z'’]*/g) ?? []).some((word) => !FILLER.has(word));

export function resolveMayhemIntent(messages: ChatMessage[], catalog: Catalog) {
  let championId: number | null = null;
  let topic: MayhemTopic | null = null;
  let valid = false;
  for (const [index, message] of messages.slice(-10).entries()) {
    if (message.role === "assistant") {
      if (index === 0 && message.content.startsWith(MAYHEM_CONTEXT)) {
        try {
          const context = JSON.parse(message.content.slice(MAYHEM_CONTEXT.length).split("\n")[0]);
          if (
            catalog.byId.has(context.championId) &&
            ["build", "augments"].includes(context.topic)
          ) {
            championId = context.championId;
            topic = context.topic;
          }
        } catch {}
      }
      continue;
    }
    const text = positiveModes(message.content);
    const mode = modeSignals(text);
    const stripped = text.replace(NORMAL_ARAM, " ").replace(MODE_WORDS, " ");
    const parsed = parseMessage(stripped, catalog);
    const build = parsed.build || BUILD_PHRASES.test(stripped);
    const explicitTopic = build ? "build" : parsed.augments ? "augments" : null;
    const named =
      parsed.championIds.length === 1 && !parsed.ambiguous ? parsed.championIds[0] : null;
    const unknownName =
      named === null &&
      (SWITCH.test(stripped) || hasUnknownWord(matchChampionMentions(stripped, catalog).remaining));
    if (
      mode.ranked ||
      mode.normalAram ||
      parsed.position ||
      parsed.counter ||
      parsed.blind ||
      (parsed.otherTopic && !explicitTopic) ||
      UNSUPPORTED.test(stripped.replace(/强化符文/g, "")) ||
      parsed.ambiguous ||
      parsed.championIds.length > 1 ||
      (build && parsed.augments) ||
      unknownName
    ) {
      championId = null;
      topic = null;
      valid = false;
      continue;
    }
    if (named !== null) championId = named;
    const followup = named !== null || FOLLOWUP.test(text.trim());
    topic = explicitTopic ?? (followup ? topic : null);
    valid = championId !== null && topic !== null;
  }
  return { championId, topic, valid };
}
