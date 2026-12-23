type RankableRecipe = { _creationTime: number; ingredients: { name: string }[] };

export function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function rankByPantry<T extends RankableRecipe>(recipes: T[], pantry: string[]): T[] {
  const have = new Set(pantry.map(normalize));
  return (
    recipes
      .map((recipe) => {
        const names = new Set(recipe.ingredients.map(({ name }) => normalize(name)));
        const matched = [...names].filter((name) => have.has(name)).length;
        return { recipe, matched, missing: names.size - matched };
      })
      .filter(({ matched }) => matched > 0)
      // oxlint-disable-next-line unicorn/no-array-sort -- sorts the fresh array from filter(); meju-mobile also imports this file and React Native 0.88's Hermes lacks toSorted()
      .sort((a, b) => a.missing - b.missing || b.recipe._creationTime - a.recipe._creationTime)
      .map(({ recipe }) => recipe)
  );
}
