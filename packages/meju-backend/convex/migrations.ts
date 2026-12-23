import { v } from "convex/values";
import { hasLegacyIngredients, toIngredients } from "./ingredients";
import { internalMutation } from "./_generated/server";

export const ingredientObjects = internalMutation({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    let changed = 0;
    for await (const recipe of ctx.db.query("recipes")) {
      if (!hasLegacyIngredients(recipe.ingredients)) continue;
      await ctx.db.patch("recipes", recipe._id, {
        ingredients: toIngredients(recipe.ingredients),
      });
      changed++;
    }
    return changed;
  },
});
