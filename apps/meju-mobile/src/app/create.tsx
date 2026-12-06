import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { AppScreen, AppText } from "../components/app-ui";
import { layoutStyles, tokens } from "../theme";
import { useRef, useState } from "react";
import { RequireAccount } from "../components/require-account";
import { useAppLocale } from "../locale-context";
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { recipeValues } from "@meju/recipes";

export default function CreatePage() {
  return (
    <RequireAccount>
      <CreateRecipeForm />
    </RequireAccount>
  );
}

function CreateRecipeForm() {
  const { m } = useAppLocale();
  const [recipeName, setRecipeName] = useState<string>("");
  const [instructions, setInstructions] = useState<string>("");
  const [ingredients, setIngredients] = useState<{ id: number; text: string }[]>([]);
  const [currIngredient, setCurrIngredient] = useState<string>("");
  const nextIngredientId = useRef(0);
  const [proteinGrams, setProteinGrams] = useState<string>("");
  const [caloriesKcal, setCaloriesKcal] = useState<string>("");
  const [fatGrams, setFatGrams] = useState<string>("");
  const [showNutrition, setShowNutrition] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const saveInProgress = useRef(false);
  const inputProps = { editable: !saving, style: [layoutStyles.input, styles.input] };

  const createRecipe = useMutation(api.recipes.create);

  function addIngredient() {
    const ingredient = currIngredient.trim();
    if (!ingredient) return;

    const entry = { id: nextIngredientId.current++, text: ingredient };
    setIngredients((previous) => [...previous, entry]);
    setCurrIngredient("");
  }

  function updateIngredient(id: number, text: string) {
    setIngredients((previous) =>
      previous.map((ingredient) => (ingredient.id === id ? { ...ingredient, text } : ingredient)),
    );
  }

  async function saveRecipe() {
    if (saveInProgress.current) return;
    saveInProgress.current = true;
    setSaving(true);
    setError("");
    try {
      const values = recipeValues(
        {
          name: recipeName,
          instructions,
          ingredients: [...ingredients.map((val) => val.text), currIngredient],
          nutrition: { caloriesKcal, proteinGrams, fatGrams },
        },
        { name: m.recipeNameRequired, nutrition: m.invalidNutrition },
      );
      await createRecipe(values);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : m.saveError);
    } finally {
      saveInProgress.current = false;
      setSaving(false);
    }
  }

  return (
    <AppScreen>
      <View style={layoutStyles.field}>
        <TextInput
          {...inputProps}
          accessibilityLabel={m.recipeName}
          value={recipeName}
          onChangeText={setRecipeName}
          placeholder={m.recipeName}
          placeholderTextColor={tokens.color.muted}
          selectionColor={tokens.color.muted}
          keyboardAppearance="dark"
          style={[layoutStyles.input, styles.input, styles.recipeName]}
        />
      </View>
      <View style={layoutStyles.field}>
        <TextInput
          {...inputProps}
          accessibilityLabel={m.instructions}
          value={instructions}
          onChangeText={setInstructions}
          placeholder={m.instructions}
          placeholderTextColor={tokens.color.muted}
          selectionColor={tokens.color.muted}
          keyboardAppearance="dark"
          multiline
          style={[layoutStyles.input, styles.input, styles.instructions]}
        />
      </View>
      <View style={layoutStyles.group}>
        {ingredients.map((ingredient) => (
          <TextInput
            {...inputProps}
            key={ingredient.id}
            accessibilityLabel={m.ingredientName}
            value={ingredient.text}
            onChangeText={(text) => updateIngredient(ingredient.id, text)}
            placeholder={m.ingredientName}
            placeholderTextColor={tokens.color.muted}
            selectionColor={tokens.color.muted}
            keyboardAppearance="dark"
            style={[layoutStyles.input, styles.input, styles.ingredient]}
          />
        ))}
        <TextInput
          {...inputProps}
          accessibilityLabel={m.addIngredient}
          value={currIngredient}
          onChangeText={setCurrIngredient}
          placeholder={m.addIngredient}
          placeholderTextColor={tokens.color.muted}
          selectionColor={tokens.color.muted}
          keyboardAppearance="dark"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={addIngredient}
          style={[layoutStyles.input, styles.input, styles.ingredient]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showNutrition, disabled: saving }}
          disabled={saving}
          onPress={() => setShowNutrition((visible) => !visible)}
          style={({ pressed }) => [
            styles.save,
            pressed && styles.savePressed,
            saving && styles.saveDisabled,
          ]}
        >
          <AppText style={[styles.saveText, styles.nutritionToggleText]}>
            {showNutrition ? m.hideNutrition : m.showNutrition}
          </AppText>
        </Pressable>
        {showNutrition ? (
          <View style={layoutStyles.group}>
            <View style={layoutStyles.field}>
              <AppText variant="label">
                {m.calories} ({m.kcal})
              </AppText>
              <TextInput
                {...inputProps}
                accessibilityLabel={`${m.calories} (${m.kcal})`}
                value={caloriesKcal}
                onChangeText={setCaloriesKcal}
                keyboardType="decimal-pad"
                keyboardAppearance="dark"
                selectionColor={tokens.color.muted}
              />
            </View>
            <View style={layoutStyles.field}>
              <AppText variant="label">
                {m.protein} ({m.grams})
              </AppText>
              <TextInput
                {...inputProps}
                accessibilityLabel={`${m.protein} (${m.grams})`}
                value={proteinGrams}
                onChangeText={setProteinGrams}
                keyboardType="decimal-pad"
                keyboardAppearance="dark"
                selectionColor={tokens.color.muted}
              />
            </View>
            <View style={layoutStyles.field}>
              <AppText variant="label">
                {m.fat} ({m.grams})
              </AppText>
              <TextInput
                {...inputProps}
                accessibilityLabel={`${m.fat} (${m.grams})`}
                value={fatGrams}
                onChangeText={setFatGrams}
                keyboardType="decimal-pad"
                keyboardAppearance="dark"
                selectionColor={tokens.color.muted}
              />
            </View>
          </View>
        ) : null}

        {error ? (
          <View style={styles.message}>
            <AppText accessibilityRole="alert" accessibilityLiveRegion="polite">
              {error}
            </AppText>
          </View>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: saving }}
          disabled={saving}
          onPress={() => {
            void saveRecipe();
          }}
          style={({ pressed }) => [
            styles.save,
            pressed && styles.savePressed,
            saving && styles.saveDisabled,
          ]}
        >
          <AppText style={styles.saveText}>{saving ? m.saving : m.saveRecipe}</AppText>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: "transparent",
    paddingHorizontal: 0,
  },
  recipeName: { fontSize: 24 },
  instructions: {
    minHeight: 280,
    textAlignVertical: "top",
  },
  ingredient: { fontStyle: "italic" },
  save: {
    alignSelf: "flex-start",
    justifyContent: "center",
    minHeight: 44,
    paddingVertical: tokens.spacing[2],
  },
  saveText: { fontSize: 20, lineHeight: 28, textDecorationLine: "underline" },
  nutritionToggleText: { fontSize: 14, lineHeight: 20 },
  savePressed: { opacity: 0.72 },
  saveDisabled: { opacity: 0.5 },
  message: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.navigationPill,
    padding: tokens.spacing[3],
  },
});
