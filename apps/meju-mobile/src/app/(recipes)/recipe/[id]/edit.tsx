import { api } from "@convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import { RecipeForm } from "../../../../components/recipe-form";
import { LoadingRecipe, SavedRecipe, type Recipe } from "../../../../components/saved-recipe";
import { useRecipeLocale } from "../../../../recipe-context";
export { RecipeError as ErrorBoundary } from "../../../../components/saved-recipe";

export default function EditPage() {
  return (
    <SavedRecipe>
      {(recipe) => {
        const { _id: id } = recipe;
        return <EditRecipe key={id} recipe={recipe} />;
      }}
    </SavedRecipe>
  );
}

function EditRecipe({ recipe }: { recipe: Recipe }) {
  const { m } = useRecipeLocale();
  const { _id: recipeId } = recipe;
  const tags = useQuery(api.tags.listForRecipe, { recipeId });
  const updateRecipe = useMutation(api.recipes.update);
  if (tags === undefined) return <LoadingRecipe />;

  return (
    <RecipeForm
      title={m.editRecipe}
      initialRecipe={recipe}
      initialTags={tags}
      submitLabel={m.saveChanges}
      onSave={(values, nextTags) => updateRecipe({ recipeId, ...values, tags: nextTags })}
      onClose={() => router.dismissTo({ pathname: "/recipe/[id]", params: { id: recipeId } })}
    />
  );
}
