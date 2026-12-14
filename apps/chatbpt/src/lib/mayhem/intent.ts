import type { ChatMessage } from "../agent/contract";
import type { Catalog } from "../champions/catalog";
import { matchChampionMentions, parseMessage } from "../intent/parse";

export type PageMode = "ranked" | "mayhem";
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

const MATCHUP =
  /对线|对面|对位|克制|打不过|怎么打|连招|\bvs\.?(?![a-z])|\bcounters?\b|\bagainst\b|\bcombos?\b|\bmatch-?ups?\b|\blan(?:e|ing)\b/i;
const SWITCH = /换|\bswitch\b/i;
// Only checked when no champion is named, so an unknown name is not answered with the previous one.
const FILLER = new Set(
  `what whats what's about how and the for his her him it its this that please pls plz me give
  show some best good should i buy get then now ok okay is are a an in on of to do does with my
  recommend recommended which also instead again so build builds item items gear augment augments
  rune runes play playing combo combos counter vs lane laning matchup against tips guide skill
  skills order spell spells boots starter core first more retry try help choose pick tell`.split(
    /\s+/,
  ),
);
const matchupNote = (text: string, catalog: Catalog) => {
  const parsed = parseMessage(text, catalog);
  return Boolean(parsed.position || parsed.counter || MATCHUP.test(text));
};
const hasUnknownWord = (text: string) =>
  (text.match(/[a-z][a-z'’]*/g) ?? []).some((word) => !FILLER.has(word));

export type MayhemIntent =
  | { kind: "champion"; championId: number; matchupNote: boolean }
  | { kind: "no_champion" | "unknown" }
  | { kind: "ambiguous" | "multiple"; ids: number[] };

/**
 * Only the champion matters on the Mayhem page. The latest message's single unambiguous
 * champion wins; a message without one reuses the conversation's champion unless it looks like
 * an unrecognized new name.
 */
export function resolveMayhemIntent(messages: ChatMessage[], catalog: Catalog): MayhemIntent {
  let championId: number | null = null;
  let latest: MayhemIntent = { kind: "no_champion" };
  for (const [index, message] of messages.slice(-10).entries()) {
    if (message.role === "assistant") {
      if (index === 0 && message.content.startsWith(MAYHEM_CONTEXT)) {
        try {
          const context: unknown = JSON.parse(
            message.content.slice(MAYHEM_CONTEXT.length).split("\n")[0],
          );
          if (
            context &&
            typeof context === "object" &&
            "championId" in context &&
            typeof context.championId === "number" &&
            catalog.byId.has(context.championId)
          )
            championId = context.championId;
        } catch {}
      }
      continue;
    }
    const stripped = positiveModes(message.content)
      .replace(NORMAL_ARAM, " ")
      .replace(MODE_WORDS, " ");
    const mentions = matchChampionMentions(stripped, catalog);
    const named = mentions.championIds;
    if (named.length + (mentions.ambiguous ? 1 : 0) > 1) {
      championId = null;
      latest = { kind: "multiple", ids: [...named, ...mentions.candidates] };
    } else if (mentions.ambiguous) {
      championId = null;
      latest = { kind: "ambiguous", ids: mentions.candidates };
    } else if (named.length === 1) {
      championId = named[0];
      latest = { kind: "champion", championId, matchupNote: matchupNote(stripped, catalog) };
    } else if (SWITCH.test(stripped) || hasUnknownWord(mentions.remaining)) {
      championId = null;
      latest = { kind: "unknown" };
    } else if (championId === null) {
      latest = { kind: "no_champion" };
    } else {
      latest = { kind: "champion", championId, matchupNote: matchupNote(stripped, catalog) };
    }
  }
  return latest;
}
