import { REGIONS, isRegion, type Player } from "../analysis/contract";
import { AUGMENT_CONTEXT_PREFIX } from "../augments/text";

const segmenter = new Intl.Segmenter();
const graphemeCount = (text: string) => [...segmenter.segment(text)].length;
import type { ChatMessage } from "../agent/contract";
import type { Catalog } from "../champions/catalog";
import type { Position } from "../opgg/api";

export type Mode = "counter" | "blind_pick" | "build" | "augments" | "other";

export type Intent = {
  mode: Mode | null;
  /** The champion the user plays, for builds or Mayhem augments. */
  championId: number | null;
  opponentId: number | null;
  position: Position | null;
};

/** Single characters that are champion names but rarely appear inside everyday words. */
const SAFE_SINGLE_CHARACTER_NAMES = new Set(["劫", "烬", "蔚", "霞", "彗"]);

const POSITION_WORDS: [Position, string[]][] = [
  ["top", ["上路", "上单", "top lane", "toplane", "top"]],
  ["jungle", ["打野", "野区", "jungle", "jungler", "jg"]],
  ["mid", ["中路", "中单", "mid lane", "midlane", "middle", "mid"]],
  ["adc", ["下路", "射手", "ad carry", "adc", "bottom", "bot"]],
  ["support", ["辅助", "support", "supp", "sup"]],
];
const BLIND_WORDS = ["盲选", "先手", "一楼", "blind pick", "blind", "first pick", "first-pick"];
const COUNTER_WORDS = ["克制", "怎么打", "怎么对线", "打不过", "counter", "beat", "against"];
const AUGMENT_WORDS = ["海克斯", "强化符文", "增幅", "augment", "augments"];
const BUILD_WORDS = [
  "出装",
  "装备",
  "符文",
  "天赋",
  "加点",
  "召唤师技能",
  "build",
  "builds",
  "item",
  "items",
  "rune",
  "runes",
  "skill order",
  "summoner spells",
];
const OTHER_TOPIC_WORDS = [
  "技能",
  "连招",
  "怎么玩",
  "攻略",
  "玩法",
  "skill",
  "skills",
  "combo",
  "combos",
  "guide",
];

const isAscii = (text: string) => /^\p{ASCII}+$/u.test(text);
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function wordPattern(word: string) {
  return isAscii(word)
    ? new RegExp(`(?<![a-z0-9])${escape(word)}(?![a-z0-9])`, "g")
    : new RegExp(escape(word), "g");
}

function takeMatches(text: string, words: string[]) {
  let remaining = text;
  let found = false;
  for (const word of words.toSorted((a, b) => b.length - a.length)) {
    const pattern = wordPattern(word);
    if (pattern.test(remaining)) {
      found = true;
      remaining = remaining.replace(pattern, (match) => " ".repeat(match.length));
    }
  }
  return { found, remaining };
}

export type ParsedMessage = {
  championIds: number[];
  ambiguous: boolean;
  position: Position | null;
  blind: boolean;
  counter: boolean;
  build: boolean;
  augments: boolean;
  otherTopic: boolean;
};

let aliasCache: { catalog: Catalog; aliases: string[] } | undefined;

function matchableAliases(catalog: Catalog) {
  if (aliasCache?.catalog !== catalog) {
    const aliases = [...catalog.aliasIndex.keys()]
      .filter((alias) => graphemeCount(alias) > 1 || SAFE_SINGLE_CHARACTER_NAMES.has(alias))
      .toSorted((a, b) => b.length - a.length);
    aliasCache = { catalog, aliases };
  }
  return aliasCache.aliases;
}

export function matchChampionMentions(text: string, catalog: Catalog) {
  let remaining = text.toLowerCase();
  const championIds = new Set<number>();
  let ambiguous = false;
  const candidates = new Set<number>();

  for (const alias of matchableAliases(catalog)) {
    const pattern = wordPattern(alias);
    if (!pattern.test(remaining)) continue;
    const ids = catalog.aliasIndex.get(alias)!;
    if (ids.size > 1) {
      ambiguous = true;
      for (const id of ids) candidates.add(id);
    } else championIds.add([...ids][0]);
    remaining = remaining.replace(pattern, (match) => " ".repeat(match.length));
  }

  return { remaining, championIds: [...championIds], ambiguous, candidates: [...candidates] };
}

export function parseMessage(text: string, catalog: Catalog): ParsedMessage {
  const matched = matchChampionMentions(text, catalog);
  let { remaining, ambiguous } = matched;
  const { championIds } = matched;
  let position: Position | null = null;
  for (const [candidate, words] of POSITION_WORDS) {
    const result = takeMatches(remaining, words);
    if (result.found) {
      if (position && position !== candidate) ambiguous = true;
      position ??= candidate;
      remaining = result.remaining;
    }
  }

  const augments = takeMatches(remaining, AUGMENT_WORDS);
  const build = takeMatches(augments.remaining, BUILD_WORDS);
  return {
    championIds,
    ambiguous,
    position,
    blind: takeMatches(remaining, BLIND_WORDS).found,
    counter: takeMatches(remaining, COUNTER_WORDS).found,
    build: build.found,
    augments: augments.found,
    otherTopic: takeMatches(build.remaining, OTHER_TOPIC_WORDS).found,
  };
}

export type ResolvedIntent = { intent: Intent; needsLlm: boolean };

export function routeAugmentConversation(messages: ChatMessage[], catalog: Catalog) {
  let active = false;
  let intent: Intent | null = null;
  const otherMessages: ChatMessage[] = [];
  for (const [index, message] of messages.entries()) {
    if (message.role === "assistant") {
      // A capped conversation may begin with the previous structured reply, not its user prompt.
      if (index === 0 && message.content.startsWith(AUGMENT_CONTEXT_PREFIX)) active = true;
      if (!active) otherMessages.push(message);
      continue;
    }
    const parsed = parseMessage(message.content, catalog);
    const switchesMode = parsed.build || parsed.counter || parsed.blind;
    const bareChampion = catalog.aliasIndex.has(
      message.content
        .trim()
        .toLowerCase()
        .replace(/[?？!！。]+$/, ""),
    );
    const followUp: boolean =
      active &&
      !parsed.otherTopic &&
      (bareChampion ||
        /(?:呢[?？。!！]*$|^(?:what about|how about|and)\b)/i.test(message.content.trim()));
    active = !switchesMode && (parsed.augments || followUp);
    intent = active
      ? {
          mode: "augments",
          championId:
            !parsed.ambiguous && parsed.championIds.length === 1 ? parsed.championIds[0] : null,
          opponentId: null,
          position: null,
        }
      : null;
    if (!active) otherMessages.push(message);
  }
  return { intent, otherMessages };
}

/**
 * Reads the latest user message; earlier user messages fill slots it leaves out,
 * e.g. "铁男怎么打？" then "上路". Build questions always go to the LLM, which tells the
 * user's champion apart from the opponent using the whole conversation.
 */
export function resolveIntent(messages: ChatMessage[], catalog: Catalog): ResolvedIntent {
  const augment = routeAugmentConversation(messages, catalog);
  if (augment.intent) return { intent: augment.intent, needsLlm: false };
  const parsed = augment.otherMessages
    .filter((message) => message.role === "user")
    .map((message) => parseMessage(message.content, catalog))
    .toReversed();
  const [latest, ...rest] = parsed;
  const earlier = rest.filter((message) => !isOtherTopic(message) && !message.build);
  if (latest.build) return unresolved(latest.position);
  if (isOtherTopic(latest)) {
    return {
      intent: { mode: "other", championId: null, opponentId: null, position: null },
      needsLlm: false,
    };
  }
  if (latest.ambiguous || latest.championIds.length > 1) return unresolved(latest.position);

  let mode: Mode | null = latest.blind
    ? "blind_pick"
    : latest.championIds.length || latest.counter
      ? "counter"
      : null;
  let opponentId: number | null = latest.championIds[0] ?? null;

  if (!mode) {
    const topic = earlier.find(
      (message) => !message.ambiguous && (message.blind || message.championIds.length === 1),
    );
    if (topic) {
      mode = topic.blind ? "blind_pick" : "counter";
      opponentId = topic.championIds[0] ?? null;
    }
  } else if (mode === "counter" && opponentId === null) {
    opponentId =
      earlier.find((message) => !message.ambiguous && message.championIds.length === 1)
        ?.championIds[0] ?? null;
  }

  const position = latest.position ?? earlier.find((message) => message.position)?.position ?? null;
  if (!mode) return unresolved(position);
  return {
    intent: {
      mode,
      championId: null,
      opponentId: mode === "counter" ? opponentId : null,
      position,
    },
    needsLlm: false,
  };
}

const unresolved = (position: Position | null): ResolvedIntent => ({
  intent: { mode: null, championId: null, opponentId: null, position },
  needsLlm: true,
});

const isOtherTopic = (message: ParsedMessage) =>
  message.otherTopic && !message.blind && !message.counter;

const REGION_PATTERN = new RegExp(`(?<![A-Za-z0-9])(${REGIONS.join("|")})(?![A-Za-z0-9])`);

export function findPlayerInMessages(messages: ChatMessage[]): Player | null {
  for (const message of messages.toReversed()) {
    if (message.role !== "user") continue;
    const id = message.content.match(
      /(?:^|\s)([^\s#]{3,16})#([^\s#]{2,5})(?=\s|$|[,，。.!?！？])/u,
    );
    const region = message.content.match(REGION_PATTERN);
    if (id && region && isRegion(region[1])) {
      return {
        game_name: id[1],
        tag_line: id[2],
        region: region[1],
      };
    }
  }
  return null;
}
