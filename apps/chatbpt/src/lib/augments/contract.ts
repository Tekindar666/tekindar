import { z } from "zod";
import { championSchema } from "../counters/contract";
import { localeSchema } from "../i18n/locales";

export const RARITIES = ["silver", "gold", "prismatic"] as const;
export const augmentEntrySchema = z.strictObject({
  id: z.number().int().positive(),
  name: z.string().trim().min(1).max(300),
  tier: z.union([
    z.literal(0),
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  popularity: z.number().nonnegative(),
});
export type AugmentEntry = z.infer<typeof augmentEntrySchema>;
export const compareAugments = (a: AugmentEntry, b: AugmentEntry) =>
  a.tier - b.tier || b.popularity - a.popularity || a.id - b.id;

export const augmentDataSchema = z
  .strictObject({
    champion_id: z.number().int().positive(),
    locale: localeSchema,
    source_url: z
      .string()
      .regex(/^https:\/\/op\.gg\/(?:zh-cn\/)?lol\/modes\/aram-mayhem\/[a-z0-9]+\/augments$/),
    retrieved_at: z.iso.datetime(),
    groups: z.strictObject({
      silver: z.array(augmentEntrySchema),
      gold: z.array(augmentEntrySchema),
      prismatic: z.array(augmentEntrySchema),
    }),
    excluded: z.strictObject({
      incomplete: z.number().int().nonnegative(),
      unsupported: z.number().int().nonnegative(),
    }),
  })
  .superRefine((data, ctx) => {
    const ids = new Set<number>();
    for (const group of Object.values(data.groups)) {
      group.forEach((entry, index) => {
        if (ids.has(entry.id) || (index > 0 && compareAugments(group[index - 1], entry) > 0)) {
          ctx.addIssue({
            code: "custom",
            message: "Entries must be unique and ranked within rarity.",
          });
        }
        ids.add(entry.id);
      });
    }
    if (!ids.size) ctx.addIssue({ code: "custom", message: "No usable augment data." });
    if (data.source_url.includes("/zh-cn/") !== (data.locale === "zh-CN")) {
      ctx.addIssue({ code: "custom", message: "Source locale must match." });
    }
  });
export type AugmentData = z.infer<typeof augmentDataSchema>;

export const augmentResponseSchema = z
  .strictObject({
    type: z.literal("augment_rankings"),
    mode: z.literal("mayhem"),
    status: z.enum(["ok", "needs_clarification", "insufficient_data"]),
    champion: championSchema.nullable(),
    ranking: augmentDataSchema.nullable(),
    message: z.string().min(1).max(1000),
    limitations: z.array(z.string().min(1).max(1000)),
  })
  .superRefine((response, ctx) => {
    const { ranking, champion, status } = response;
    if (
      (status === "ok" && (!champion || !ranking)) ||
      (status !== "ok" && ranking) ||
      (ranking && champion?.id !== ranking.champion_id) ||
      (status === "insufficient_data" && !champion)
    )
      ctx.addIssue({ code: "custom", message: "Ranking status and champion must agree." });
  });
export type AugmentResponse = z.infer<typeof augmentResponseSchema>;
