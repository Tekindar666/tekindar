import { api } from "@convex/_generated/api";
import { formatRecipeDate, ingredientsAtHome } from "@meju/i18n";
import { normalize } from "@recipe/can-make";
import { Screen, Stack, Text } from "@tekindar/styles";
import { useQuery } from "convex/react";
import { router, Stack as NavigationStack } from "expo-router";
import { View } from "react-native";
import { RecipeHeader } from "../../../../components/recipe-header";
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
          <Screen title={recipe.name}>
            <NavigationStack.Screen options={{ header: renderEditableHeader }} />
            <Text size="sm" muted>
              {formatRecipeDate(locale, createdAt)}
            </Text>
            <RecipeTags recipeId={recipe._id} />
            {ingredients.length > 0 && (
              <View accessibilityLabel={m.ingredients}>
                <Stack gap="sm">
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
                    >
                      <Stack direction="row" align="start" gap="sm">
                        <Text style={{ width: 16 }}>{inPantry ? "✓" : ""}</Text>
                        <Text style={{ flex: 1 }}>
                          <Text muted={have && !inPantry}>{name}</Text>
                          {amount ? (
                            <Text size="sm" muted>
                              {" "}
                              · {amount}
                            </Text>
                          ) : null}
                        </Text>
                      </Stack>
                    </View>
                  ))}
                  {have && (
                    <Text size="sm" muted style={{ marginTop: 8 }}>
                      {ingredientsAtHome(locale, atHome, ingredients.length)}
                    </Text>
                  )}
                </Stack>
              </View>
            )}
            {recipe.instructions ? <Text>{recipe.instructions}</Text> : null}
            {nutritionFields.map(
              ([key, label, unit]) =>
                recipe[key] !== undefined && (
                  <Text key={key}>
                    {m[label]}: {new Intl.NumberFormat(locale).format(recipe[key])} {m[unit]}
                  </Text>
                ),
            )}
          </Screen>
        );
      }}
    </SavedRecipe>
  );
}
