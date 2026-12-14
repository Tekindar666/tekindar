import { z } from "zod";
import { championSchema } from "../counters/contract";
import { localeSchema } from "../i18n/locales";

const entry = z.strictObject({
  id: z.string().regex(/^[a-zA-Z0-9]+$/),
  name: z.string().trim().min(1).max(300),
});
const options = (min: number, max: number) => z.array(z.array(entry).min(min).max(max)).min(1).max(30);
const skill = z.enum(["Q", "W", "E", "R"]);
export const mayhemBuildDataSchema = z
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
          priority: z.array(skill).min(3).max(4).refine(keys => new Set(keys).size === keys.length),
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
export type MayhemBuildData = z.infer<typeof mayhemBuildDataSchema>;
export const mayhemBuildResponseSchema = z
  .strictObject({
    type: z.literal("mayhem_build"),
    mode: z.literal("mayhem"),
    status: z.enum(["ok", "insufficient_data"]),
    champion: championSchema,
    build: mayhemBuildDataSchema.nullable(),
    message: z.string().min(1).max(1000),
    limitations: z.array(z.string().min(1).max(1000)),
  })
  .refine(
    (r) => (r.status === "ok" ? r.build?.champion_id === r.champion.id : r.build === null),
    "Build status and champion must agree.",
  );
export type MayhemBuildResponse = z.infer<typeof mayhemBuildResponseSchema>;
export const modeClarificationSchema = z.strictObject({
  type: z.literal("mode_clarification"),
  mode: z.enum(["ranked", "mayhem"]),
  status: z.literal("needs_clarification"),
  message: z.string().min(1).max(1000),
  href: z.enum(["/", "/mayhem"]).nullable(),
  limitations: z.array(z.string()),
});
export type ModeClarification = z.infer<typeof modeClarificationSchema>;
