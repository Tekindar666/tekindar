import { formatRecipeDate } from "@meju/i18n";
import { router, Stack } from "expo-router";
import { View } from "react-native";
import { RecipeHeader } from "../../../../components/recipe-header";
import { AppScreen, AppText } from "../../../../components/app-ui";
import { RecipeTags, SavedRecipe } from "../../../../components/saved-recipe";
import { nutritionFields, useRecipeLocale } from "../../../../recipe-context";
export { RecipeError as ErrorBoundary } from "../../../../components/saved-recipe";

function renderEditableHeader({ route }: { route: { params?: object } }) {
  const params = route.params;
  const id = params && "id" in params ? params.id : undefined;
  return (
    <RecipeHeader
      onEdit={
        typeof id === "string"
          ? () => router.push({ pathname: "/recipe/[id]/edit", params: { id } })
          : undefined
      }
    />
  );
}

export default function RecipeDetail() {
  const { locale, m } = useRecipeLocale();
  return (
    <SavedRecipe>
      {({ _creationTime: createdAt, ...recipe }) => (
        <AppScreen>
          <Stack.Screen options={{ header: renderEditableHeader }} />
          <View>
            <AppText variant="heading" accessibilityRole="header">
              {recipe.name}
            </AppText>
            <AppText variant="muted">{formatRecipeDate(locale, createdAt)}</AppText>
          </View>
          <RecipeTags recipeId={recipe._id} />
          {recipe.ingredients.length > 0 && (
            <View accessibilityLabel={m.ingredients}>
              {recipe.ingredients.map(({ name, amount }, i) => (
                <AppText key={i}>
                  • {name}
                  {amount ? <AppText variant="muted"> · {amount}</AppText> : null}
                </AppText>
              ))}
            </View>
          )}
          {recipe.instructions ? <AppText>{recipe.instructions}</AppText> : null}
          {nutritionFields.map(
            ([key, label, unit]) =>
              recipe[key] !== undefined && (
                <AppText key={key}>
                  {m[label]}: {new Intl.NumberFormat(locale).format(recipe[key])} {m[unit]}
                </AppText>
              ),
          )}
        </AppScreen>
      )}
    </SavedRecipe>
  );
}
