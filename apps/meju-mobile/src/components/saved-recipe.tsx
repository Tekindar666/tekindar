import { api } from "@convex/_generated/api";
import type { Doc, Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { router, useLocalSearchParams, type ErrorBoundaryProps } from "expo-router";
import type { ReactNode } from "react";
import { AppButton, AppScreen, AppText } from "./app-ui";
import { useRecipeLocale } from "../recipe-context";

export function RecipeError({ retry }: ErrorBoundaryProps) {
  const { m } = useRecipeLocale();
  return (
    <AppScreen>
      <AppText>{m.loadError}</AppText>
      <AppText>{m.loadErrorDetail}</AppText>
      <AppButton
        title={m.tryAgain}
        onPress={() => {
          void retry();
        }}
      />
      <AppButton title={m.allRecipes} onPress={() => router.dismissTo("/")} />
    </AppScreen>
  );
}

export function SavedRecipe({ children }: { children: (recipe: Doc<"recipes">) => ReactNode }) {
  const { id } = useLocalSearchParams<{ id: Id<"recipes"> }>();
  const { m } = useRecipeLocale();
  const recipe = useQuery(api.recipes.getMine, { recipeId: id });
  if (!recipe)
    return (
      <AppScreen>
        <AppText>{recipe === undefined ? m.loadingRecipe : m.notFound}</AppText>
        {recipe === null && (
          <AppButton title={m.allRecipes} onPress={() => router.dismissTo("/")} />
        )}
      </AppScreen>
    );
  return children(recipe);
}
