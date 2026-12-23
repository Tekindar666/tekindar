import { getCurrentUser, getOrCreateUserId, requireUserId } from "./auth";
import { paginationResultValidator, paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import schema from "./schema";
import { cleanIngredients, ingredient } from "./ingredients";
import { mutation, query, type MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

const recipeDoc = schema.doc("recipes");

const recipeFields = {
  name: v.string(),
  instructions: v.string(),
  ingredients: v.array(ingredient),
  proteinGrams: v.optional(v.number()),
  fatGrams: v.optional(v.number()),
  caloriesKcal: v.optional(v.number()),
};

async function insertTags(
  ctx: MutationCtx,
  recipeId: Id<"recipes">,
  ownerId: Id<"users">,
  tags: string[],
) {
  for (const rawTag of tags) {
    const tag = rawTag.trim();
    if (tag.length === 0) continue;
    await ctx.db.insert("recipeTags", { recipeId, ownerId, tag });
  }
}

async function deleteTags(ctx: MutationCtx, recipeId: Id<"recipes">) {
  for await (const recipeTag of ctx.db
    .query("recipeTags")
    .withIndex("by_recipe", (q) => q.eq("recipeId", recipeId))) {
    await ctx.db.delete(recipeTag._id);
  }
}

export const listMine = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(recipeDoc),
  handler: async (ctx, args) => {
    if (!(await ctx.auth.getUserIdentity())) throw new Error("Authentication required");
    const user = await getCurrentUser(ctx);
    if (!user) return { page: [], isDone: true, continueCursor: "" };

    const result = await ctx.db
      .query("recipes")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .order("desc")
      .paginate(args.paginationOpts);
    return result;
  },
});

export const listByTag = query({
  args: { paginationOpts: paginationOptsValidator, tag: v.string() },
  returns: paginationResultValidator(recipeDoc),
  handler: async (ctx, args) => {
    // probably should make this a unified helper 'checkAuth()';
    if (!(await ctx.auth.getUserIdentity())) throw new Error("Authentication required");
    const user = await getCurrentUser(ctx);
    if (!user) return { page: [], isDone: true, continueCursor: "" };

    const result = await ctx.db
      .query("recipeTags")
      .withIndex("by_owner_tag", (q) => q.eq("ownerId", user._id).eq("tag", args.tag.trim()))
      .order("desc")
      .paginate(args.paginationOpts);

    const docs = await Promise.all(result.page.map((row) => ctx.db.get(row.recipeId)));

    return {
      ...result,
      page: docs.filter((doc) => doc !== null),
    };
  },
});

export const getMine = query({
  args: { recipeId: v.string() },
  returns: v.union(recipeDoc, v.null()),
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return null;

    const recipeId = ctx.db.normalizeId("recipes", args.recipeId);
    if (!recipeId) return null;

    const recipe = await ctx.db.get(recipeId);
    if (!recipe || recipe.ownerId !== user._id) return null;

    return recipe;
  },
});

export const create = mutation({
  args: { ...recipeFields, tags: v.optional(v.array(v.string())) },
  returns: v.id("recipes"),
  handler: async (ctx, args) => {
    const { tags, ...recipe } = args;
    const ownerId = await getOrCreateUserId(ctx);
    if (!args.name.trim()) {
      throw new Error("Recipe name cannot be empty");
    }
    const now = Date.now();
    const recipeId = await ctx.db.insert("recipes", {
      ...recipe,
      ingredients: cleanIngredients(recipe.ingredients),
      ownerId,
      updatedAt: now,
    });

    if (tags) await insertTags(ctx, recipeId, ownerId, tags);

    return recipeId;
  },
});

export const update = mutation({
  args: {
    recipeId: v.id("recipes"),
    ...recipeFields,
    tags: v.optional(v.array(v.string())),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const recipe = await ctx.db.get(args.recipeId);
    if (!recipe || recipe.ownerId !== ownerId) {
      throw new Error("Recipe not found");
    }
    if (!args.name.trim()) {
      throw new Error("Recipe name cannot be empty");
    }

    const { recipeId, tags, ...fields } = args;
    await ctx.db.patch("recipes", recipeId, {
      ...fields,
      ingredients: cleanIngredients(fields.ingredients),
      caloriesKcal: fields.caloriesKcal,
      proteinGrams: fields.proteinGrams,
      fatGrams: fields.fatGrams,
      updatedAt: Date.now(),
    });
    if (tags) {
      await deleteTags(ctx, recipeId);
      await insertTags(ctx, recipeId, ownerId, tags);
    }
    return null;
  },
});

export const edit = mutation({
  args: {
    recipeId: v.string(),
    name: v.optional(v.string()),
    instructions: v.optional(v.string()),
    ingredients: v.optional(v.array(ingredient)),
    proteinGrams: v.optional(v.union(v.number(), v.null())),
    fatGrams: v.optional(v.union(v.number(), v.null())),
    caloriesKcal: v.optional(v.union(v.number(), v.null())),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const { recipeId: rawRecipeId, ...changes } = args;
    const recipeId = ctx.db.normalizeId("recipes", rawRecipeId);
    const recipe = recipeId ? await ctx.db.get(recipeId) : null;
    if (!recipeId || !recipe || recipe.ownerId !== ownerId) {
      throw new Error("Recipe not found");
    }
    if (args.name !== undefined && !args.name.trim()) {
      throw new Error("Recipe name cannot be empty");
    }

    if (!Object.values(changes).some((value) => value !== undefined)) {
      throw new Error("Provide at least one field to edit");
    }
    await ctx.db.patch("recipes", recipeId, {
      ...(changes.name !== undefined ? { name: changes.name } : {}),
      ...(changes.instructions !== undefined ? { instructions: changes.instructions } : {}),
      ...(changes.ingredients !== undefined
        ? { ingredients: cleanIngredients(changes.ingredients) }
        : {}),
      ...(changes.proteinGrams !== undefined
        ? { proteinGrams: changes.proteinGrams ?? undefined }
        : {}),
      ...(changes.fatGrams !== undefined ? { fatGrams: changes.fatGrams ?? undefined } : {}),
      ...(changes.caloriesKcal !== undefined
        ? { caloriesKcal: changes.caloriesKcal ?? undefined }
        : {}),
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const remove = mutation({
  args: { recipeId: v.id("recipes") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const recipe = await ctx.db.get(args.recipeId);
    if (!recipe || recipe.ownerId !== ownerId) {
      throw new Error("Recipe not found");
    }

    await deleteTags(ctx, args.recipeId);
    await ctx.db.delete(args.recipeId);
    return null;
  },
});
