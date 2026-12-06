import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRecipeLocale } from "../recipe-context";
import { tokens } from "../theme";
import { AppButton, AppText } from "./app-ui";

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
      <View style={styles.actions}>
        <AppButton
          title={returnRecipeId ? m.backToRecipe : m.allRecipes}
          onPress={() =>
            router.dismissTo(
              returnRecipeId ? { pathname: "/recipe/[id]", params: { id: returnRecipeId } } : "/",
            )
          }
        />
        {returnRecipeId && (
          <AppText variant="label" accessibilityRole="header" style={styles.title}>
            {m.editRecipe}
          </AppText>
        )}
        {onEdit && <AppButton title={m.editRecipe} onPress={onEdit} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { alignSelf: "center", marginRight: tokens.spacing[4] },
  header: { backgroundColor: tokens.color.background },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: tokens.spacing[2],
  },
});
