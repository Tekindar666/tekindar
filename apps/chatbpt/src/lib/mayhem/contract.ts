import { z } from "zod";
import { RARITIES, augmentEntrySchema, compareAugments } from "../augments/contract";
import { iconSchema } from "../builds/contract";
import { championSchema } from "../counters/contract";
import { localeSchema } from "../i18n/locales";

export const MAYHEM_AUGMENTS_PER_RARITY = 10;

const entry = z.strictObject({
  id: z.string().regex(/^[a-zA-Z0-9]+$/),
  name: z.string().trim().min(1).max(300),
});
const iconEntry = entry.extend({ icon: iconSchema });
const skill = z.enum(["Q", "W", "E", "R"]);

function buildSchema<E extends z.ZodType>(entrySchema: E) {
  const options = (min: number, max: number) =>
    z.array(z.array(entrySchema).min(min).max(max)).min(1).max(30);
  return z
    .strictObject({
      mode: z.literal("mayhem"),
      champion_id: z.number().int().positive(),
      locale: localeSchema,
      source_url: z
        .string()
        .regex(/^https:\/\/op\.gg\/(?:zh-cn\/)?lol\/modes\/aram-mayhem\/[a-z0-9]+\/build$/),
      retrieved_at: z.iso.datetime(),
      spells: options(2, 2),
      starter: options(1, 10),
      boots: options(1, 1),
      core: options(3, 10),
      skills: z
        .array(
          z.strictObject({
            priority: z
              .array(skill)
              .min(3)
              .max(4)
              .refine((keys) => new Set(keys).size === keys.length),
            order: z.array(skill).min(15).max(18),
          }),
        )
        .min(1)
        .max(10),
    })
    .refine(
      (data) => data.source_url.includes("/zh-cn/") === (data.locale === "zh-CN"),
      "Source locale must match.",
    );
}

/** Adapter output: names and source IDs only. */
export const mayhemBuildDataSchema = buildSchema(entry);
export type MayhemBuildData = z.infer<typeof mayhemBuildDataSchema>;
/** Reply build: the same data plus server-resolved Data Dragon icons (or null). */
export const mayhemBuildSchema = buildSchema(iconEntry);
export type MayhemBuild = z.infer<typeof mayhemBuildSchema>;

const count = z.number().int().nonnegative();
export const mayhemAugmentsSchema = z
  .strictObject({
    champion_id: z.number().int().positive(),
    locale: localeSchema,
    source_url: z
      .string()
      .regex(/^https:\/\/op\.gg\/(?:zh-cn\/)?lol\/modes\/aram-mayhem\/[a-z0-9]+\/augments$/),
    retrieved_at: z.iso.datetime(),
    groups: z.strictObject({
      silver: z.array(augmentEntrySchema).max(MAYHEM_AUGMENTS_PER_RARITY),
      gold: z.array(augmentEntrySchema).max(MAYHEM_AUGMENTS_PER_RARITY),
      prismatic: z.array(augmentEntrySchema).max(MAYHEM_AUGMENTS_PER_RARITY),
    }),
    totals: z.strictObject({ silver: count, gold: count, prismatic: count }),
    excluded: z.strictObject({ incomplete: count, unsupported: count }),
  })
  .superRefine((data, ctx) => {
    const ids = new Set<number>();
    for (const rarity of RARITIES) {
      const group = data.groups[rarity];
      if (group.length !== Math.min(MAYHEM_AUGMENTS_PER_RARITY, data.totals[rarity]))
        ctx.addIssue({ code: "custom", message: "Shown count must be the top of the total." });
      group.forEach((item, index) => {
        if (ids.has(item.id) || (index > 0 && compareAugments(group[index - 1], item) > 0))
          ctx.addIssue({ code: "custom", message: "Entries must be unique and ranked." });
        ids.add(item.id);
      });
    }
    if (!ids.size) ctx.addIssue({ code: "custom", message: "No usable augment data." });
    if (data.source_url.includes("/zh-cn/") !== (data.locale === "zh-CN"))
      ctx.addIssue({ code: "custom", message: "Source locale must match." });
  });
export type MayhemAugments = z.infer<typeof mayhemAugmentsSchema>;

export const mayhemResponseSchema = z
  .strictObject({
    type: z.literal("mayhem_recommendation"),
    mode: z.literal("mayhem"),
    status: z.enum(["ok", "insufficient_data"]),
    champion: championSchema,
    portrait: iconSchema,
    build: mayhemBuildSchema.nullable(),
    augments: mayhemAugmentsSchema.nullable(),
    message: z.string().min(1).max(1000),
    limitations: z.array(z.string().min(1).max(1000)),
  })
  .superRefine((r, ctx) => {
    const id = r.champion.id;
    const hasData = r.build !== null || r.augments !== null;
    if (
      (r.status === "ok") !== hasData ||
      (r.build && r.build.champion_id !== id) ||
      (r.augments && r.augments.champion_id !== id)
    )
      ctx.addIssue({ code: "custom", message: "Status, data and champion must agree." });
  });
export type MayhemResponse = z.infer<typeof mayhemResponseSchema>;

export const modeClarificationSchema = z.strictObject({
  type: z.literal("mode_clarification"),
  mode: z.enum(["ranked", "mayhem"]),
  status: z.literal("needs_clarification"),
  message: z.string().min(1).max(1000),
  href: z.enum(["/", "/mayhem"]).nullable(),
  limitations: z.array(z.string()),
});
export type ModeClarification = z.infer<typeof modeClarificationSchema>;
