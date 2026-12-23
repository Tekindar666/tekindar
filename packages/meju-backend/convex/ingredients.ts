import { v, type Infer } from "convex/values";

export const ingredient = v.object({ name: v.string(), amount: v.optional(v.string()) });

export type Ingredient = Infer<typeof ingredient>;

export function toIngredients(ingredients: (string | Ingredient)[]): Ingredient[] {
  return ingredients.map((value) => (typeof value === "string" ? { name: value } : value));
}

export function hasLegacyIngredients(ingredients: (string | Ingredient)[]) {
  return ingredients.some((value) => typeof value === "string");
}

export function cleanIngredients(ingredients: Ingredient[]): Ingredient[] {
  return ingredients.flatMap(({ name, amount }) => {
    const trimmedName = name.trim();
    if (!trimmedName) return [];
    const trimmedAmount = amount?.trim();
    return [trimmedAmount ? { name: trimmedName, amount: trimmedAmount } : { name: trimmedName }];
  });
}
