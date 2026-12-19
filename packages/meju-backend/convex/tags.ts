import { getCurrentUser } from "./auth";
import { v } from "convex/values";
import { query } from "./_generated/server";

const MAX_TAGS = 200;

export const listMine = query({
  args: {},
  returns: v.array(v.string()),
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];

    const tags: string[] = [];
    let lastTag: string | null = null;
    while (tags.length < MAX_TAGS) {
      const after: string | null = lastTag;
      const row = await ctx.db
        .query("recipeTags")
        .withIndex("by_owner_tag", (q) =>
          after === null ? q.eq("ownerId", user._id) : q.eq("ownerId", user._id).gt("tag", after),
        )
        .first();
      if (!row) break;
      tags.push(row.tag);
      lastTag = row.tag;
    }
    return tags;
  },
});

export const listForRecipe = query({
  args: { recipeId: v.string() },
  returns: v.array(v.string()),
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];

    const recipeId = ctx.db.normalizeId("recipes", args.recipeId);
    if (!recipeId) return [];

    const recipe = await ctx.db.get(recipeId);
    if (!recipe || recipe.ownerId !== user._id) return [];

    const rows = await ctx.db
      .query("recipeTags")
      .withIndex("by_recipe", (q) => q.eq("recipeId", recipeId))
      .take(MAX_TAGS);
    return rows.map((row) => row.tag);
  },
});
