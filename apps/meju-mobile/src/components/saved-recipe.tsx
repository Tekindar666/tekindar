import { api } from "@convex/_generated/api";
import type { Doc, Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { router, useLocalSearchParams, type ErrorBoundaryProps } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { AppButton, AppScreen, AppText } from "./app-ui";
import { useRecipeLocale } from "../recipe-context";
import { layoutStyles, tokens } from "../theme";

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

export function RecipeTags({ recipeId }: { recipeId: Id<"recipes"> }) {
  const { m } = useRecipeLocale();
  const tags = useQuery(api.tags.listForRecipe, { recipeId });
  if (!tags?.length) return null;

  return (
    <View style={layoutStyles.field}>
      <AppText variant="label">{m.tags}</AppText>
      <View style={styles.tags}>
        {tags.map((tag, index) => (
          <AppText key={`${tag}-${index}`} variant="muted" style={styles.tag}>
            {tag}
          </AppText>
        ))}
      </View>
    </View>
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

const styles = StyleSheet.create({
  tags: { flexDirection: "row", flexWrap: "wrap", gap: tokens.spacing[2] },
  tag: {
    maxWidth: "100%",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.spacing[2],
    paddingVertical: tokens.spacing[1],
  },
});
