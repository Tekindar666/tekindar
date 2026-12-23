import { v, type Infer } from "convex/values";

export const ingredient = v.object({ name: v.string(), amount: v.optional(v.string()) });

export type Ingredient = Infer<typeof ingredient>;

export function cleanIngredients(ingredients: Ingredient[]): Ingredient[] {
  return ingredients.flatMap(({ name, amount }) => {
    const trimmedName = name.trim();
    if (!trimmedName) return [];
    const trimmedAmount = amount?.trim();
    return [trimmedAmount ? { name: trimmedName, amount: trimmedAmount } : { name: trimmedName }];
  });
}
