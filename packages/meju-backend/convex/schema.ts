import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { ingredient } from "./ingredients";

export default defineSchema({
  users: defineTable({
    tokenIdentifier: v.optional(v.string()),
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    displayName: v.optional(v.string()),
  })
    .index("by_tokenIdentifier", ["tokenIdentifier"])
    .index("email", ["email"])
    .index("phone", ["phone"]),

  recipes: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    instructions: v.string(),
    ingredients: v.array(v.union(v.string(), ingredient)),
    proteinGrams: v.optional(v.number()),
    fatGrams: v.optional(v.number()),
    caloriesKcal: v.optional(v.number()),
    updatedAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  recipeTags: defineTable({
    ownerId: v.id("users"),
    recipeId: v.id("recipes"),
    tag: v.string(),
  })
    .index("by_owner_tag", ["ownerId", "tag"])
    .index("by_recipe", ["recipeId"]),

  pantryItems: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
  }).index("by_owner_name", ["ownerId", "name"]),
});
