import { getCurrentUser, getOrCreateUserId, requireUserId } from "./auth";
import { v } from "convex/values";
import schema from "./schema";
import { mutation, query } from "./_generated/server";

const MAX_PANTRY_ITEMS = 1000;

function normalizeName(name: string) {
  return name.trim().toLowerCase();
}

export const listMine = query({
  args: {},
  returns: v.array(schema.doc("pantryItems")),
  handler: async (ctx) => {
    if (!(await ctx.auth.getUserIdentity())) throw new Error("Authentication required");
    const user = await getCurrentUser(ctx);
    if (!user) return [];

    return await ctx.db
      .query("pantryItems")
      .withIndex("by_owner_name", (q) => q.eq("ownerId", user._id))
      .take(MAX_PANTRY_ITEMS);
  },
});

export const add = mutation({
  args: { name: v.string() },
  returns: v.id("pantryItems"),
  handler: async (ctx, args) => {
    const name = normalizeName(args.name);
    if (!name) throw new Error("Pantry item name cannot be empty");
    const ownerId = await getOrCreateUserId(ctx);

    const existing = await ctx.db
      .query("pantryItems")
      .withIndex("by_owner_name", (q) => q.eq("ownerId", ownerId).eq("name", name))
      .first();
    if (existing) return existing._id;

    return await ctx.db.insert("pantryItems", { ownerId, name });
  },
});

export const remove = mutation({
  args: { itemId: v.id("pantryItems") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const item = await ctx.db.get(args.itemId);
    if (!item || item.ownerId !== ownerId) {
      throw new Error("Pantry item not found");
    }
    await ctx.db.delete(args.itemId);
    return null;
  },
});
