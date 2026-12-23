import { api } from "@convex/_generated/api";
import { recipeValues } from "@meju/recipes";
import { useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, TextInput, View, type TextInputInstance } from "react-native";
import { AppButton, AppScreen, AppText } from "../../../../components/app-ui";
import { SavedRecipe, type Recipe } from "../../../../components/saved-recipe";
import { nutritionFields, useRecipeLocale } from "../../../../recipe-context";
import { layoutStyles, tokens } from "../../../../theme";
export { RecipeError as ErrorBoundary } from "../../../../components/saved-recipe";

export default function EditPage() {
  return (
    <SavedRecipe>
      {(recipe) => {
        const { _id: id } = recipe;
        return <EditTags key={id} recipe={recipe} />;
      }}
    </SavedRecipe>
  );
}

function EditTags({ recipe }: { recipe: Recipe }) {
  const { m } = useRecipeLocale();
  const tags = useQuery(api.tags.listForRecipe, { recipeId: recipe._id });
  if (tags === undefined)
    return (
      <AppScreen>
        <AppText>{m.loadingRecipe}</AppText>
      </AppScreen>
    );
  return <EditForm recipe={recipe} initialTags={tags} />;
}

function EditForm({ recipe, initialTags }: { recipe: Recipe; initialTags: string[] }) {
  const { m } = useRecipeLocale();
  const { _id: recipeId } = recipe;
  const update = useMutation(api.recipes.update);
  const [name, setName] = useState(recipe.name);
  const [instructions, setInstructions] = useState(recipe.instructions);
  const [ingredients, setIngredients] = useState(() =>
    recipe.ingredients.map((ingredient) => ({ ...ingredient, amount: ingredient.amount ?? "" })),
  );
  const [draft, setDraft] = useState({ name: "", amount: "" });
  const draftNameInput = useRef<TextInputInstance>(null);
  const [tags, setTags] = useState(() => initialTags.map((text, id) => ({ id, text })));
  const [draftTag, setDraftTag] = useState("");
  const nextTagId = useRef(initialTags.length);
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

  function updateIngredient(index: number, change: { name?: string; amount?: string }) {
    setIngredients((previous) =>
      previous.map((ingredient, i) => (i === index ? { ...ingredient, ...change } : ingredient)),
    );
  }

  function addDraft() {
    const ingredient = { name: draft.name.trim(), amount: draft.amount.trim() };
    if (!ingredient.name) return;
    setIngredients((previous) => [...previous, ingredient]);
    setDraft({ name: "", amount: "" });
    draftNameInput.current?.focus();
  }

  function addTag() {
    const text = draftTag.trim();
    if (!text || saving) return;
    const entry = { id: nextTagId.current++, text };
    setTags((previous) => [...previous, entry]);
    setDraftTag("");
  }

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
      await update({
        recipeId,
        ...values,
        tags: [...tags.map(({ text }) => text), draftTag]
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
      });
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
        {ingredients.map((ingredient, index) => (
          <View key={index} style={styles.ingredientRow}>
            <TextInput
              {...field}
              style={[layoutStyles.input, styles.ingredient]}
              accessibilityLabel={m.ingredientName}
              placeholder={m.ingredientName}
              value={ingredient.name}
              onChangeText={(next) => updateIngredient(index, { name: next })}
            />
            <TextInput
              {...field}
              style={[layoutStyles.input, styles.ingredient]}
              accessibilityLabel={m.ingredientAmount}
              placeholder={m.ingredientAmount}
              value={ingredient.amount}
              onChangeText={(next) => updateIngredient(index, { amount: next })}
            />
          </View>
        ))}
        <View style={styles.ingredientRow}>
          <TextInput
            {...field}
            ref={draftNameInput}
            style={[layoutStyles.input, styles.ingredient]}
            accessibilityLabel={m.ingredientName}
            placeholder={m.ingredientPlaceholder}
            value={draft.name}
            onChangeText={(text) => setDraft((previous) => ({ ...previous, name: text }))}
            submitBehavior="submit"
            returnKeyType="next"
            onSubmitEditing={addDraft}
          />
          <TextInput
            {...field}
            style={[layoutStyles.input, styles.ingredient]}
            accessibilityLabel={m.ingredientAmount}
            placeholder={m.ingredientAmountPlaceholder}
            value={draft.amount}
            onChangeText={(amount) => setDraft((previous) => ({ ...previous, amount }))}
            submitBehavior="submit"
            returnKeyType="next"
            onSubmitEditing={addDraft}
          />
        </View>
      </View>
      <View style={layoutStyles.field}>
        <AppText variant="label">{m.tags}</AppText>
        {tags.map(({ id, text }) => (
          <TextInput
            {...field}
            key={id}
            accessibilityLabel={m.tagName}
            placeholder={m.tagName}
            value={text}
            onChangeText={(value) =>
              setTags((previous) =>
                previous.map((tag) => (tag.id === id ? { ...tag, text: value } : tag)),
              )
            }
            autoCapitalize="none"
            autoCorrect={false}
          />
        ))}
        <TextInput
          {...field}
          accessibilityLabel={m.tagName}
          placeholder={m.tagPlaceholder}
          value={draftTag}
          onChangeText={setDraftTag}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={addTag}
        />
      </View>
      <View style={layoutStyles.field}>
        {nutritionFields.map(([key, , , placeholder]) => (
          <TextInput
            {...field}
            key={key}
            accessibilityLabel={m[placeholder]}
            placeholder={m[placeholder]}
            keyboardType="decimal-pad"
            value={nutrition[key]}
            onChangeText={(value) => setNutrition((previous) => ({ ...previous, [key]: value }))}
          />
        ))}
      </View>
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

const styles = StyleSheet.create({
  ingredientRow: { flexDirection: "row", gap: tokens.spacing[3] },
  ingredient: { flex: 1 },
});
