import { v } from "convex/values";
import { getCurrentUser, getOrCreateUserId } from "./auth";
import { mutation, query } from "./_generated/server";
import schema from "./schema";

const userDoc = schema.doc("users");

export const current = query({
  args: {},
  returns: v.union(userDoc, v.null()),
  handler: async (ctx) => await getCurrentUser(ctx),
});

export const updateDisplayName = mutation({
  args: { displayName: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await getOrCreateUserId(ctx);
    const displayName = args.displayName.trim();
    if (!displayName) {
      throw new Error("Display name cannot be empty");
    }

    await ctx.db.patch(userId, { displayName });
    return null;
  },
});
