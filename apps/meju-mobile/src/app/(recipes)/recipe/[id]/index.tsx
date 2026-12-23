import { api } from "@convex/_generated/api";
import { formatRecipeDate, ingredientsAtHome } from "@meju/i18n";
import { normalize } from "@recipe/can-make";
import { useQuery } from "convex/react";
import { router, Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { RecipeHeader } from "../../../../components/recipe-header";
import { AppScreen, AppText } from "../../../../components/app-ui";
import { RecipeTags, SavedRecipe } from "../../../../components/saved-recipe";
import { nutritionFields, useRecipeLocale } from "../../../../recipe-context";
import { tokens } from "../../../../theme";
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
  const pantry = useQuery(api.pantry.listMine);
  const have = pantry?.length ? new Set(pantry.map(({ name }) => normalize(name))) : undefined;
  return (
    <SavedRecipe>
      {({ _creationTime: createdAt, ...recipe }) => {
        const ingredients = recipe.ingredients.map((ingredient) => ({
          ...ingredient,
          inPantry: have?.has(normalize(ingredient.name)),
        }));
        const atHome = ingredients.filter(({ inPantry }) => inPantry).length;
        return (
          <AppScreen>
            <Stack.Screen options={{ header: renderEditableHeader }} />
            <View>
              <AppText variant="heading" accessibilityRole="header">
                {recipe.name}
              </AppText>
              <AppText variant="muted">{formatRecipeDate(locale, createdAt)}</AppText>
            </View>
            <RecipeTags recipeId={recipe._id} />
            {ingredients.length > 0 && (
              <View accessibilityLabel={m.ingredients} style={styles.ingredients}>
                {ingredients.map(({ name, amount, inPantry }, i) => (
                  <View
                    key={i}
                    accessible
                    accessibilityLabel={[
                      name,
                      have && (inPantry ? m.inPantry : m.notInPantry),
                      amount,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                    style={styles.ingredient}
                  >
                    <AppText style={styles.mark}>{inPantry ? "✓" : ""}</AppText>
                    <AppText style={styles.ingredientText}>
                      <AppText style={have && !inPantry ? styles.missing : undefined}>
                        {name}
                      </AppText>
                      {amount ? <AppText variant="muted"> · {amount}</AppText> : null}
                    </AppText>
                  </View>
                ))}
                {have && (
                  <AppText variant="muted" style={styles.summary}>
                    {ingredientsAtHome(locale, atHome, ingredients.length)}
                  </AppText>
                )}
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
        );
      }}
    </SavedRecipe>
  );
}

const styles = StyleSheet.create({
  ingredients: { gap: tokens.spacing[2] },
  ingredient: { flexDirection: "row", gap: tokens.spacing[3] },
  mark: { width: 16, color: tokens.color.foreground },
  ingredientText: { flex: 1 },
  missing: { color: tokens.color.muted },
  summary: { marginTop: tokens.spacing[2] },
});
