import { api } from "@convex/_generated/api";
import type { Doc } from "@convex/_generated/dataModel";
import { recipeValues } from "@meju/recipes";
import { useMutation } from "convex/react";
import { router } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";
import { AppButton, AppScreen, AppText } from "../../../../components/app-ui";
import { SavedRecipe } from "../../../../components/saved-recipe";
import { nutritionFields, useRecipeLocale } from "../../../../recipe-context";
import { layoutStyles, tokens } from "../../../../theme";
export { RecipeError as ErrorBoundary } from "../../../../components/saved-recipe";

export default function EditPage() {
  return (
    <SavedRecipe>
      {(recipe) => {
        const { _id: id } = recipe;
        return <EditForm key={id} recipe={recipe} />;
      }}
    </SavedRecipe>
  );
}

function EditForm({ recipe }: { recipe: Doc<"recipes"> }) {
  const { m } = useRecipeLocale();
  const { _id: recipeId } = recipe;
  const update = useMutation(api.recipes.update);
  const [name, setName] = useState(recipe.name);
  const [instructions, setInstructions] = useState(recipe.instructions);
  const [ingredients, setIngredients] = useState(recipe.ingredients);
  const [draft, setDraft] = useState("");
  const [nutrition, setNutrition] = useState({
    caloriesKcal: recipe.caloriesKcal?.toString() ?? "",
    proteinGrams: recipe.proteinGrams?.toString() ?? "",
    fatGrams: recipe.fatGrams?.toString() ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const field = {
    style: layoutStyles.input,
    editable: !saving,
    placeholderTextColor: tokens.color.muted,
  };

  function showDetail() {
    router.dismissTo({ pathname: "/recipe/[id]", params: { id: recipeId } });
  }

  async function save() {
    if (saving) return;
    setError("");
    try {
      const values = recipeValues(
        { name, instructions, ingredients: [...ingredients, draft], nutrition },
        { name: m.recipeNameRequired, nutrition: m.invalidNutrition },
      );
      setSaving(true);
      await update({ recipeId, ...values });
      showDetail();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : m.saveError);
      setSaving(false);
    }
  }

  return (
    <AppScreen>
      <TextInput
        {...field}
        accessibilityLabel={m.recipeName}
        placeholder={m.recipeName}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        {...field}
        multiline
        accessibilityLabel={m.instructions}
        placeholder={m.instructions}
        value={instructions}
        onChangeText={setInstructions}
      />
      <View style={layoutStyles.field}>
        {ingredients.map((text, index) => (
          <TextInput
            {...field}
            key={index}
            accessibilityLabel={m.ingredientName}
            placeholder={m.ingredientName}
            value={text}
            onChangeText={(next) =>
              setIngredients((previous) => previous.map((v, i) => (i === index ? next : v)))
            }
          />
        ))}
        <TextInput
          {...field}
          accessibilityLabel={m.ingredientName}
          placeholder={m.ingredientPlaceholder}
          value={draft}
          onChangeText={setDraft}
          submitBehavior="submit"
          returnKeyType="next"
          onSubmitEditing={() => {
            if (!draft.trim()) return;
            setIngredients((previous) => [...previous, draft.trim()]);
            setDraft("");
          }}
        />
      </View>
      {nutritionFields.map(([key, label, unit]) => (
        <View style={layoutStyles.field} key={key}>
          <AppText variant="label">
            {m[label]} ({m[unit]})
          </AppText>
          <TextInput
            {...field}
            accessibilityLabel={m[label]}
            keyboardType="decimal-pad"
            value={nutrition[key]}
            onChangeText={(value) => setNutrition((previous) => ({ ...previous, [key]: value }))}
          />
        </View>
      ))}
      {error ? <AppText accessibilityRole="alert">{error}</AppText> : null}
      <AppButton
        title={saving ? m.saving : m.saveChanges}
        disabled={saving}
        onPress={() => {
          void save();
        }}
      />
      <AppButton title={m.cancel} disabled={saving} onPress={showDetail} />
    </AppScreen>
  );
}
