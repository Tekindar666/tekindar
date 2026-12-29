import { recipeValues, type RecipeValues } from "@meju/recipes";
import { Button, NumberField, Screen, Stack, TextField, type TextFieldRef } from "@tekindar/styles";
import { useRef, useState } from "react";
import { View } from "react-native";
import { nutritionFields, useRecipeLocale } from "../recipe-context";
import { Status } from "./status";

type IngredientText = { name: string; amount: string };

const emptyIngredient: IngredientText = { name: "", amount: "" };

type Props = {
  /** For screen readers. */
  title: string;
  initialRecipe?: RecipeValues;
  initialTags?: string[];
  submitLabel: string;
  onSave: (values: RecipeValues, tags: string[]) => Promise<unknown>;
  /** Leaves the form: after saving, and with "cancel". Without it, the form stays as it is. */
  onClose?: () => void;
};

export function RecipeForm({
  title,
  initialRecipe,
  initialTags = [],
  submitLabel,
  onSave,
  onClose,
}: Props) {
  const { m } = useRecipeLocale();
  const [name, setName] = useState(initialRecipe?.name ?? "");
  const [instructions, setInstructions] = useState(initialRecipe?.instructions ?? "");
  const [ingredients, setIngredients] = useState(
    () =>
      initialRecipe?.ingredients.map((ingredient, id) => ({
        id,
        name: ingredient.name,
        amount: ingredient.amount ?? "",
      })) ?? [],
  );
  const nextIngredientId = useRef(ingredients.length);
  const [draftIngredient, setDraftIngredient] = useState(emptyIngredient);
  const draftNameRef = useRef<TextFieldRef>(null);
  const [tags, setTags] = useState(() => initialTags.map((text, id) => ({ id, text })));
  const nextTagId = useRef(tags.length);
  const [draftTag, setDraftTag] = useState("");
  const [nutrition, setNutrition] = useState({
    caloriesKcal: initialRecipe?.caloriesKcal ?? null,
    proteinGrams: initialRecipe?.proteinGrams ?? null,
    fatGrams: initialRecipe?.fatGrams ?? null,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  // A second tap can come before `saving` has disabled the button.
  const saveInProgress = useRef(false);

  function updateIngredient(id: number, change: Partial<IngredientText>) {
    setIngredients((previous) =>
      previous.map((ingredient) =>
        ingredient.id === id ? { ...ingredient, ...change } : ingredient,
      ),
    );
  }

  function addDraftIngredient() {
    const ingredient = { name: draftIngredient.name.trim(), amount: draftIngredient.amount.trim() };
    if (!ingredient.name || saveInProgress.current) return;
    const id = nextIngredientId.current++;
    setIngredients((previous) => [...previous, { id, ...ingredient }]);
    setDraftIngredient(emptyIngredient);
    draftNameRef.current?.focus();
  }

  function addDraftTag() {
    const text = draftTag.trim();
    if (!text || saveInProgress.current) return;
    const id = nextTagId.current++;
    setTags((previous) => [...previous, { id, text }]);
    setDraftTag("");
  }

  async function save() {
    if (saveInProgress.current) return;
    saveInProgress.current = true;
    setSaving(true);
    setError("");
    try {
      const values = recipeValues(
        {
          name,
          instructions,
          ingredients: [...ingredients, draftIngredient],
          nutrition: {
            caloriesKcal: String(nutrition.caloriesKcal ?? ""),
            proteinGrams: String(nutrition.proteinGrams ?? ""),
            fatGrams: String(nutrition.fatGrams ?? ""),
          },
        },
        { name: m.recipeNameRequired, nutrition: m.invalidNutrition },
      );
      const tagValues = [...tags.map(({ text }) => text), draftTag]
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);
      await onSave(values, tagValues);
      if (onClose) {
        // Stays locked, because the form is still there while the page slides away.
        onClose();
        return;
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : m.saveError);
    }
    saveInProgress.current = false;
    setSaving(false);
  }

  return (
    <Screen title={title} hideTitle>
      <Stack gap="lg">
        <TextField
          label={m.recipeName}
          placeholder={m.recipeName}
          plain
          size="lg"
          disabled={saving}
          value={name}
          onChange={setName}
        />
        <TextField
          label={m.instructions}
          placeholder={m.instructions}
          plain
          multiline
          rows={11}
          disabled={saving}
          value={instructions}
          onChange={setInstructions}
        />

        <View>
          {ingredients.map(({ id, ...ingredient }) => (
            <Stack key={id} direction="row">
              <TextField
                label={m.ingredientName}
                placeholder={m.ingredientName}
                plain
                disabled={saving}
                value={ingredient.name}
                onChange={(value) => updateIngredient(id, { name: value })}
                style={{ flex: 1 }}
              />
              <TextField
                label={m.ingredientAmount}
                placeholder={m.ingredientAmount}
                plain
                disabled={saving}
                value={ingredient.amount}
                onChange={(value) => updateIngredient(id, { amount: value })}
                style={{ flex: 1 }}
              />
            </Stack>
          ))}
          <Stack direction="row">
            <TextField
              label={m.ingredientName}
              placeholder={m.ingredientPlaceholder}
              plain
              disabled={saving}
              value={draftIngredient.name}
              onChange={(value) => setDraftIngredient((previous) => ({ ...previous, name: value }))}
              onSubmit={addDraftIngredient}
              ref={draftNameRef}
              style={{ flex: 1 }}
            />
            <TextField
              label={m.ingredientAmount}
              placeholder={m.ingredientAmountPlaceholder}
              plain
              disabled={saving}
              value={draftIngredient.amount}
              onChange={(value) =>
                setDraftIngredient((previous) => ({ ...previous, amount: value }))
              }
              onSubmit={addDraftIngredient}
              style={{ flex: 1 }}
            />
          </Stack>
        </View>

        <View>
          {tags.map(({ id, text }) => (
            <TextField
              key={id}
              label={m.tagName}
              placeholder={m.tagName}
              plain
              verbatim
              disabled={saving}
              value={text}
              onChange={(value) =>
                setTags((previous) =>
                  previous.map((tag) => (tag.id === id ? { ...tag, text: value } : tag)),
                )
              }
            />
          ))}
          <TextField
            label={m.tagName}
            placeholder={m.tagPlaceholder}
            plain
            verbatim
            disabled={saving}
            value={draftTag}
            onChange={setDraftTag}
            onSubmit={addDraftTag}
          />
        </View>

        <View>
          {nutritionFields.map(([key, , , placeholder]) => (
            <NumberField
              key={key}
              label={m[placeholder]}
              placeholder={m[placeholder]}
              plain
              disabled={saving}
              value={nutrition[key]}
              onChange={(value) => setNutrition((previous) => ({ ...previous, [key]: value }))}
            />
          ))}
        </View>

        {error && <Status isError>{error}</Status>}
        <Button onPress={() => void save()} loading={saving}>
          {saving ? m.saving : submitLabel}
        </Button>
        {onClose && (
          <Button onPress={onClose} disabled={saving}>
            {m.cancel}
          </Button>
        )}
      </Stack>
    </Screen>
  );
}
