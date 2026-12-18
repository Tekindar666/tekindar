import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parseCatalog } from "../champions/catalog";
import { createAugmentSource } from "./source";
import { augmentDataSchema } from "./contract";

const catalog = parseCatalog(
  readFileSync(".agents/skills/chinese-champion-aliases/SKILL.md", "utf8"),
);
const source = createAugmentSource(catalog);

for (const championId of [266, 81, 99]) {
  for (const locale of ["en", "zh-CN"] as const) {
    it(`live Mayhem: ${catalog.byId.get(championId)!.name} / ${locale}`, async () => {
      const data = await source(championId, locale);
      expect(augmentDataSchema.safeParse(data).success).toBe(true);
      for (const entries of Object.values(data.groups)) expect(entries.length).toBeGreaterThan(0);
      expect(data.locale).toBe(locale);
      expect(data.champion_id).toBe(championId);
      const entries = Object.values(data.groups).flat();
      expect(entries.some((entry) => entry.tier < 3)).toBe(true);
      if (locale === "zh-CN")
        expect(entries.some((entry) => /\p{Script=Han}/u.test(entry.name))).toBe(true);
      console.log(
        JSON.stringify({
          source: data.source_url,
          retrieved: data.retrieved_at,
          counts: Object.fromEntries(
            Object.entries(data.groups).map(([rarity, group]) => [rarity, group.length]),
          ),
          excluded: data.excluded,
          tiers: [...new Set(entries.map((entry) => entry.tier))].toSorted((a, b) => a - b),
          first: Object.fromEntries(
            Object.entries(data.groups).map(([rarity, group]) => [rarity, group[0]]),
          ),
        }),
      );
    });
  }
}
