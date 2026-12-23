type SearchableRecipe = { name: string; ingredients: { name: string }[] };

function normalize(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase().trim();
}

function withinOneEdit(left: string, right: string): boolean {
  if (Math.abs(left.length - right.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (left.length >= right.length) i++;
    if (right.length >= left.length) j++;
  }
  return edits + Number(i < left.length || j < right.length) <= 1;
}

function matches(text: string, token: string): boolean {
  const normalized = normalize(text);
  if (normalized.includes(token)) return true;
  return (
    token.length >= 3 &&
    normalized.split(/[^\p{L}\p{N}]+/u).some((word) => withinOneEdit(word, token))
  );
}

export function searchRecipes<T extends SearchableRecipe>(recipes: T[], query: string): T[] {
  const normalized = normalize(query);
  if (!normalized) return recipes;
  const tokens = normalized.split(/\s+/);
  return (
    recipes
      .map((recipe) => {
        const nameMatches = tokens.filter((token) => matches(recipe.name, token)).length;
        const allMatch = tokens.every(
          (token) =>
            matches(recipe.name, token) ||
            recipe.ingredients.some((ingredient) => matches(ingredient.name, token)),
        );
        const score = normalize(recipe.name) === normalized ? tokens.length + 1 : nameMatches;
        return { recipe, score, allMatch };
      })
      .filter(({ allMatch }) => allMatch)
      // oxlint-disable-next-line unicorn/no-array-sort -- sorts the fresh array from filter(); meju-mobile also imports this file and React Native 0.88's Hermes lacks toSorted()
      .sort((a, b) => b.score - a.score)
      .map(({ recipe }) => recipe)
  );
}
