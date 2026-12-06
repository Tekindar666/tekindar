export { useAppLocale as useRecipeLocale } from "./locale-context";

export const nutritionFields = [
  ["caloriesKcal", "calories", "kcal"],
  ["proteinGrams", "protein", "grams"],
  ["fatGrams", "fat", "grams"],
] as const;
