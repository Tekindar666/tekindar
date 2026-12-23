export { useAppLocale as useRecipeLocale } from "./locale-context";

export const nutritionFields = [
  ["caloriesKcal", "calories", "kcal", "caloriesPlaceholder"],
  ["proteinGrams", "protein", "grams", "proteinPlaceholder"],
  ["fatGrams", "fat", "grams", "fatPlaceholder"],
] as const;
