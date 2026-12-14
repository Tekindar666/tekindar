import { z } from "zod";
import { mayhemBuildResponseSchema, modeClarificationSchema } from "../mayhem/contract";
import { augmentResponseSchema } from "../augments/contract";
import { counterResponseSchema } from "../counters/contract";
import { playerSchema } from "../analysis/contract";
import { blindPickResponseSchema } from "../blind-picks/contract";
import { buildResponseSchema } from "../builds/contract";
import { modelSchema } from "../models";
import { localeSchema } from "../i18n/locales";

export const MAX_CHAT_MESSAGES = 10;
export const MAX_USER_MESSAGE_LENGTH = 4000;
export const MAX_ASSISTANT_MESSAGE_LENGTH = 8000;

export const chatMessageSchema = z.discriminatedUnion("role", [
  z.strictObject({
    role: z.literal("user"),
    content: z.string().trim().min(1).max(MAX_USER_MESSAGE_LENGTH),
  }),
  z.strictObject({
    role: z.literal("assistant"),
    content: z.string().trim().min(1).max(MAX_ASSISTANT_MESSAGE_LENGTH),
  }),
]);

export const agentRequestSchema = z.strictObject({
  messages: z
    .array(chatMessageSchema)
    .min(1)
    .max(MAX_CHAT_MESSAGES)
    .refine((messages) => messages.at(-1)?.role === "user", {
      message: "The last message must come from the user.",
    }),
  mode: z.enum(["ranked", "mayhem"]).optional(),
  player: playerSchema.optional(),
  model: modelSchema.optional(),
  locale: localeSchema.optional(),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type AgentRequest = z.infer<typeof agentRequestSchema>;

export const agentResponseSchema = z.discriminatedUnion("type", [
  counterResponseSchema,
  blindPickResponseSchema,
  buildResponseSchema,
  augmentResponseSchema,
  mayhemBuildResponseSchema,
  modeClarificationSchema,
]);

export type AgentResponse = z.infer<typeof agentResponseSchema>;

export const canSummarize = (response: AgentResponse) =>
  response.status === "ok" &&
  (response.type === "counter_recommendations" || response.type === "blind_pick_recommendations");
