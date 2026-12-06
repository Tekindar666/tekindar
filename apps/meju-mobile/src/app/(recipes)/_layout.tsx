import { Stack } from "expo-router";
import { RecipeHeader } from "../../components/recipe-header";
import { RequireAccount } from "../../components/require-account";
import { useRecipeLocale } from "../../recipe-context";
import { tokens } from "../../theme";

function renderRecipeHeader() {
  return <RecipeHeader />;
}

function renderEditHeader({ route }: { route: { params?: object } }) {
  const params = route.params;
  const id = params && "id" in params ? params.id : undefined;
  return <RecipeHeader returnRecipeId={typeof id === "string" ? id : undefined} />;
}

export default function RecipeStack() {
  const { m } = useRecipeLocale();
  return (
    <RequireAccount safeAreaEdges={["top", "left", "right"]}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: tokens.color.background },
          headerTintColor: tokens.color.foreground,
          contentStyle: { backgroundColor: tokens.color.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: m.recipes }} />
        <Stack.Screen
          name="recipe/[id]/index"
          options={{ title: m.recipes, header: renderRecipeHeader }}
        />
        <Stack.Screen
          name="recipe/[id]/edit"
          options={{ title: m.editRecipe, header: renderEditHeader }}
        />
      </Stack>
    </RequireAccount>
  );
}
