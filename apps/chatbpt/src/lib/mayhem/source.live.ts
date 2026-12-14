import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parseCatalog } from "../champions/catalog";
import { createMayhemBuildSource } from "./source";
import { mayhemBuildDataSchema } from "./contract";

const catalog = parseCatalog(
  readFileSync(".agents/skills/chinese-champion-aliases/SKILL.md", "utf8"),
);
const source = createMayhemBuildSource(catalog);
for (const id of [266, 99])
  for (const locale of ["en", "zh-CN"] as const) {
    it(`live Mayhem build: ${id} / ${locale}`, async () => {
      const data = await source(id, locale);
      expect(mayhemBuildDataSchema.safeParse(data).success).toBe(true);
      expect(data.champion_id).toBe(id);
      expect(data.locale).toBe(locale);
      expect(data.core.length).toBeGreaterThan(0);
      if (locale === "zh-CN")
        expect(data.core.flat().some((item) => /\p{Script=Han}/u.test(item.name))).toBe(true);
      console.log(JSON.stringify(data));
    });
  }
