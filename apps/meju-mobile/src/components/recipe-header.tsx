import { Button, Heading, Stack } from "@tekindar/styles";
import { space } from "@tekindar/styles/src/tokens";
import { router } from "expo-router";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../colors";
import { useRecipeLocale } from "../recipe-context";

export function RecipeHeader({
  onEdit,
  returnRecipeId,
}: {
  onEdit?: () => void;
  returnRecipeId?: string;
}) {
  const { m } = useRecipeLocale();
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.header}>
      <Stack
        direction="row"
        justify="between"
        style={{ marginLeft: space.lg, marginRight: space.lg }}
      >
        <Button
          onPress={() =>
            router.dismissTo(
              returnRecipeId ? { pathname: "/recipe/[id]", params: { id: returnRecipeId } } : "/",
            )
          }
        >
          {returnRecipeId ? m.backToRecipe : m.allRecipes}
        </Button>
        {returnRecipeId && <Heading level={3}>{m.editRecipe}</Heading>}
        {onEdit && <Button onPress={onEdit}>{m.editRecipe}</Button>}
      </Stack>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.background },
});
