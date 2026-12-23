import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from "react-native";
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
  const [ingredients, setIngredients] = useState<{ id: number; name: string; amount: string }[]>(
    [],
  );
  const [currIngredient, setCurrIngredient] = useState({ name: "", amount: "" });
  const nextIngredientId = useRef(0);
  const draftNameInput = useRef<TextInputInstance>(null);
  const [tags, setTags] = useState<{ id: number; text: string }[]>([]);
  const [draftTag, setDraftTag] = useState("");
  const nextTagId = useRef(0);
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
    const name = currIngredient.name.trim();
    if (!name) return;

    const entry = { id: nextIngredientId.current++, name, amount: currIngredient.amount.trim() };
    setIngredients((previous) => [...previous, entry]);
    setCurrIngredient({ name: "", amount: "" });
    draftNameInput.current?.focus();
  }

  function updateIngredient(id: number, change: { name?: string; amount?: string }) {
    setIngredients((previous) =>
      previous.map((ingredient) =>
        ingredient.id === id ? { ...ingredient, ...change } : ingredient,
      ),
    );
  }

  function addTag() {
    const text = draftTag.trim();
    if (!text || saveInProgress.current) return;

    const entry = { id: nextTagId.current++, text };
    setTags((previous) => [...previous, entry]);
    setDraftTag("");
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
          ingredients: [...ingredients, currIngredient],
          nutrition: { caloriesKcal, proteinGrams, fatGrams },
        },
        { name: m.recipeNameRequired, nutrition: m.invalidNutrition },
      );
      await createRecipe({
        ...values,
        tags: [...tags.map(({ text }) => text), draftTag]
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
      });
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
          <View key={ingredient.id} style={styles.ingredientRow}>
            <TextInput
              {...inputProps}
              accessibilityLabel={m.ingredientName}
              value={ingredient.name}
              onChangeText={(name) => updateIngredient(ingredient.id, { name })}
              placeholder={m.ingredientName}
              placeholderTextColor={tokens.color.muted}
              selectionColor={tokens.color.muted}
              keyboardAppearance="dark"
              style={[layoutStyles.input, styles.input, styles.ingredient]}
            />
            <TextInput
              {...inputProps}
              accessibilityLabel={m.ingredientAmount}
              value={ingredient.amount}
              onChangeText={(amount) => updateIngredient(ingredient.id, { amount })}
              placeholder={m.ingredientAmount}
              placeholderTextColor={tokens.color.muted}
              selectionColor={tokens.color.muted}
              keyboardAppearance="dark"
              style={[layoutStyles.input, styles.input, styles.ingredient]}
            />
          </View>
        ))}
        <View style={styles.ingredientRow}>
          <TextInput
            {...inputProps}
            ref={draftNameInput}
            accessibilityLabel={m.addIngredient}
            value={currIngredient.name}
            onChangeText={(name) => setCurrIngredient((previous) => ({ ...previous, name }))}
            placeholder={m.addIngredient}
            placeholderTextColor={tokens.color.muted}
            selectionColor={tokens.color.muted}
            keyboardAppearance="dark"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={addIngredient}
            style={[layoutStyles.input, styles.input, styles.ingredient]}
          />
          <TextInput
            {...inputProps}
            accessibilityLabel={m.ingredientAmount}
            value={currIngredient.amount}
            onChangeText={(amount) => setCurrIngredient((previous) => ({ ...previous, amount }))}
            placeholder={m.ingredientAmountPlaceholder}
            placeholderTextColor={tokens.color.muted}
            selectionColor={tokens.color.muted}
            keyboardAppearance="dark"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={addIngredient}
            style={[layoutStyles.input, styles.input, styles.ingredient]}
          />
        </View>
        <View style={layoutStyles.field}>
          <AppText variant="label">{m.tags}</AppText>
          {tags.map(({ id, text }) => (
            <TextInput
              {...inputProps}
              key={id}
              accessibilityLabel={m.tagName}
              value={text}
              onChangeText={(value) =>
                setTags((previous) =>
                  previous.map((tag) => (tag.id === id ? { ...tag, text: value } : tag)),
                )
              }
              placeholder={m.tagName}
              placeholderTextColor={tokens.color.muted}
              selectionColor={tokens.color.muted}
              keyboardAppearance="dark"
              autoCapitalize="none"
              autoCorrect={false}
            />
          ))}
          <TextInput
            {...inputProps}
            accessibilityLabel={m.tagName}
            value={draftTag}
            onChangeText={setDraftTag}
            placeholder={m.tagPlaceholder}
            placeholderTextColor={tokens.color.muted}
            selectionColor={tokens.color.muted}
            keyboardAppearance="dark"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={addTag}
          />
        </View>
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
  ingredient: { flex: 1, fontStyle: "italic" },
  ingredientRow: { flexDirection: "row", gap: tokens.spacing[3] },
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
