export type Ingredient = { name: string; amount?: string };

export type RecipeValues = {
  name: string;
  instructions: string;
  ingredients: Ingredient[];
  caloriesKcal?: number;
  proteinGrams?: number;
  fatGrams?: number;
};

type Nutrition = { caloriesKcal: string; proteinGrams: string; fatGrams: string };

export function cleanIngredients(ingredients: Ingredient[]): Ingredient[] {
  return ingredients.flatMap(({ name, amount }) => {
    const trimmedName = name.trim();
    if (!trimmedName) return [];
    const trimmedAmount = amount?.trim();
    return [trimmedAmount ? { name: trimmedName, amount: trimmedAmount } : { name: trimmedName }];
  });
}

export function recipeValues(
  {
    nutrition,
    ...fields
  }: {
    name: string;
    instructions: string;
    ingredients: Ingredient[];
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
    ingredients: cleanIngredients(fields.ingredients),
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
