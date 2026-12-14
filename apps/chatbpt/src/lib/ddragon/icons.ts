import { z } from "zod";

export const DDRAGON_CDN = "https://ddragon.leagueoflegends.com/cdn";

/** Image file names per ID for one Data Dragon patch. */
export type IconSet = {
  version: string;
  items: Set<number>;
  spells: Map<number, string>;
  /** Summoner spells by Data Dragon string ID, e.g. SummonerFlash. */
  spellNames: Map<string, string>;
  runes: Map<number, string>;
  champions: Map<number, string>;
};

export type IconResolver = {
  item: (id: number | null) => string | null;
  spell: (id: number | null) => string | null;
  spellByName: (id: string) => string | null;
  rune: (id: number | null) => string | null;
  champion: (id: number | null) => string | null;
};

function file(files: Map<number, string>, id: number, toPath: (name: string) => string) {
  const name = files.get(id);
  return name ? toPath(name) : null;
}

/** Unknown IDs, such as items newer than the Data Dragon patch, resolve to null. */
export function iconResolver(set: IconSet | null): IconResolver {
  const icon = (id: number | null, path: (set: IconSet, id: number) => string | null) => {
    const found = set && id !== null ? path(set, id) : null;
    return found ? `${DDRAGON_CDN}/${found}` : null;
  };
  return {
    item: (id) => icon(id, (s, n) => (s.items.has(n) ? `${s.version}/img/item/${n}.png` : null)),
    spell: (id) =>
      icon(id, (s, n) => file(s.spells, n, (name) => `${s.version}/img/spell/${name}`)),
    spellByName: (id) => {
      const name = set?.spellNames.get(id);
      return set && name ? `${DDRAGON_CDN}/${set.version}/img/spell/${name}` : null;
    },
    rune: (id) => icon(id, (s, n) => file(s.runes, n, (path) => `img/${path}`)),
    champion: (id) =>
      icon(id, (s, n) => file(s.champions, n, (name) => `${s.version}/img/champion/${name}`)),
  };
}

const imageData = z.object({
  data: z.record(z.string(), z.object({ key: z.string(), image: z.object({ full: z.string() }) })),
});

/** Parses champion.json or summoner.json: numeric `key` to image file. */
export function parseImages(json: unknown): Map<number, string> {
  return new Map(
    Object.values(imageData.parse(json).data)
      .filter((entry) => /^\d+$/.test(entry.key))
      .map((entry) => [Number(entry.key), entry.image.full]),
  );
}

/** Parses summoner.json: string spell ID (the record key) to image file. */
export function parseImagesById(json: unknown): Map<string, string> {
  return new Map(
    Object.entries(imageData.parse(json).data).map(([id, entry]) => [id, entry.image.full]),
  );
}

export function parseItems(json: unknown): Set<number> {
  const data = z.object({ data: z.record(z.string(), z.unknown()) }).parse(json).data;
  return new Set(
    Object.keys(data)
      .filter((key) => /^\d+$/.test(key))
      .map(Number),
  );
}

const iconEntry = z.object({ id: z.number(), icon: z.string() });
const runeTrees = z.array(
  iconEntry.extend({
    slots: z.array(z.object({ runes: z.array(iconEntry) })),
  }),
);

/** Rune trees and runes from runesReforged.json, by ID. */
export function parseRunes(json: unknown): Map<number, string> {
  const icons = new Map<number, string>();
  for (const tree of runeTrees.parse(json)) {
    icons.set(tree.id, tree.icon);
    for (const slot of tree.slots) for (const rune of slot.runes) icons.set(rune.id, rune.icon);
  }
  return icons;
}
