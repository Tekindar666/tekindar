export type RecipeValues = {
  name: string;
  instructions: string;
  ingredients: string[];
  caloriesKcal?: number;
  proteinGrams?: number;
  fatGrams?: number;
};

type Nutrition = { caloriesKcal: string; proteinGrams: string; fatGrams: string };

export function recipeValues(
  {
    nutrition,
    ...fields
  }: {
    name: string;
    instructions: string;
    ingredients: string[];
    nutrition: Nutrition;
  },
  errors = {
    name: "Recipe name cannot be empty.",
    nutrition: "Nutrition values must be non-negative numbers.",
  },
): RecipeValues {
  const name = fields.name.trim();
  if (!name) throw new Error(errors.name);
  const values: RecipeValues = {
    ...fields,
    name,
    ingredients: fields.ingredients.map((text) => text.trim()).filter(Boolean),
  };
  for (const key of ["caloriesKcal", "proteinGrams", "fatGrams"] as const) {
    const text = nutrition[key].trim();
    if (!text) continue;
    const value = Number(text);
    if (!Number.isFinite(value) || value < 0) throw new Error(errors.nutrition);
    values[key] = value;
  }
  return values;
}
