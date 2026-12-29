import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button, Loading, Screen, Stack, Tag, Text } from "@tekindar/styles";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { router, useLocalSearchParams, type ErrorBoundaryProps } from "expo-router";
import type { ReactNode } from "react";
import { View } from "react-native";
import { useRecipeLocale } from "../recipe-context";

export type Recipe = NonNullable<FunctionReturnType<typeof api.recipes.getMine>>;

export function RecipeError({ retry }: ErrorBoundaryProps) {
  const { m } = useRecipeLocale();
  return (
    <Screen title={m.loadError}>
      <Text>{m.loadErrorDetail}</Text>
      <Button onPress={() => void retry()}>{m.tryAgain}</Button>
      <AllRecipes />
    </Screen>
  );
}

function AllRecipes() {
  const { m } = useRecipeLocale();
  return <Button onPress={() => router.dismissTo("/")}>{m.allRecipes}</Button>;
}

export function RecipeTags({ recipeId }: { recipeId: Id<"recipes"> }) {
  const { m } = useRecipeLocale();
  const tags = useQuery(api.tags.listForRecipe, { recipeId });
  if (!tags?.length) return null;

  return (
    <View accessible accessibilityLabel={`${m.tags}: ${tags.join(", ")}`}>
      <Stack direction="row" wrap>
        {tags.map((tag, index) => (
          <Tag key={`${tag}-${index}`}>{tag}</Tag>
        ))}
      </Stack>
    </View>
  );
}

export function LoadingRecipe() {
  const { m } = useRecipeLocale();
  return (
    <Screen title={m.recipes} hideTitle>
      <Loading label={m.loadingRecipe} />
    </Screen>
  );
}

export function SavedRecipe({ children }: { children: (recipe: Recipe) => ReactNode }) {
  const { id } = useLocalSearchParams<{ id: Id<"recipes"> }>();
  const { m } = useRecipeLocale();
  const recipe = useQuery(api.recipes.getMine, { recipeId: id });
  if (recipe === undefined) return <LoadingRecipe />;
  if (recipe === null) {
    return (
      <Screen title={m.notFound}>
        <AllRecipes />
      </Screen>
    );
  }
  return children(recipe);
}
