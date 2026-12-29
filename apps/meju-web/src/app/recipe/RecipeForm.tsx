"use client";

import { recipeValues, type RecipeValues } from "@meju/recipes";
import {
  Button,
  Link,
  NumberField,
  Screen,
  Stack,
  Text,
  TextField,
  type TextFieldRef,
} from "@tekindar/styles";
import NextLink from "next/link";
import { useRef, useState, type KeyboardEvent, type SubmitEvent } from "react";
import { flushSync } from "react-dom";
import { useLocale } from "../LocaleProvider";
import { navigateFields } from "./create/keyboard";
import styles from "./RecipeForm.module.css";

type Entry = {
  id: string;
  text: string;
};

type IngredientEntry = {
  id: string;
  name: string;
  amount: string;
};

const emptyIngredient = { name: "", amount: "" };

type Props = {
  /** For screen readers. */
  title: string;
  initialRecipe?: RecipeValues;
  initialTags?: string[];
  onSave: (values: RecipeValues, tags: string[]) => Promise<void>;
  submitLabel: string;
  cancelHref?: string;
  showTags?: boolean;
};

export function RecipeForm({
  title,
  initialRecipe,
  initialTags,
  onSave,
  submitLabel,
  cancelHref,
  showTags = false,
}: Props) {
  const { m } = useLocale();
  const nutritionFields = [
    { key: "caloriesKcal", label: m.caloriesPlaceholder },
    { key: "proteinGrams", label: m.proteinPlaceholder },
    { key: "fatGrams", label: m.fatPlaceholder },
  ] as const;
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState(initialRecipe?.name ?? "");
  const [instructions, setInstructions] = useState(initialRecipe?.instructions ?? "");
  const [currIngredients, setCurrIngredients] = useState<IngredientEntry[]>(
    () =>
      initialRecipe?.ingredients.map((ingredient, index) => ({
        id: String(index),
        name: ingredient.name,
        amount: ingredient.amount ?? "",
      })) ?? [],
  );
  const [draftIngredient, setDraftIngredient] = useState(emptyIngredient);
  const draftNameRef = useRef<TextFieldRef>(null);
  const [tags, setTags] = useState<Entry[]>(
    () => initialTags?.map((text, index) => ({ id: String(index), text })) ?? [],
  );
  const [draftTag, setDraftTag] = useState("");
  const [nutrition, setNutrition] = useState({
    caloriesKcal: initialRecipe?.caloriesKcal ?? null,
    proteinGrams: initialRecipe?.proteinGrams ?? null,
    fatGrams: initialRecipe?.fatGrams ?? null,
  });

  const [showInvalid, setShowInvalid] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateIngredient(id: string, change: Partial<typeof emptyIngredient>) {
    setCurrIngredients((previous) =>
      previous.map((ingredient) =>
        ingredient.id === id ? { ...ingredient, ...change } : ingredient,
      ),
    );
  }

  function addDraftIngredient() {
    const ingredient = {
      id: crypto.randomUUID(),
      name: draftIngredient.name.trim(),
      amount: draftIngredient.amount.trim(),
    };
    if (!ingredient.name) return;
    setCurrIngredients((previous) => [...previous, ingredient]);
    setDraftIngredient(emptyIngredient);
    draftNameRef.current?.focus();
  }

  function addDraftTag() {
    const text = draftTag.trim();
    if (!text) return;
    setTags((previous) => [...previous, { id: crypto.randomUUID(), text }]);
    setDraftTag("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    navigateFields(event);
    // The form has no submit button, so the browser doesn't do this. The rows that add something
    // have prevented the default by now.
    if (event.key !== "Enter" || event.isDefaultPrevented()) return;
    if (!(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    // This Enter picks a word in a Chinese keyboard. Safari only reports it as 229.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    formRef.current?.requestSubmit();
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    // Shows the errors right away, so the first field that has one can get the focus.
    flushSync(() => setShowInvalid(true));
    const invalid = formRef.current?.querySelector<HTMLElement>("[aria-invalid]");
    if (invalid) {
      invalid.focus();
      return;
    }
    try {
      const values = recipeValues(
        {
          name,
          instructions,
          ingredients: [...currIngredients, draftIngredient],
          nutrition: {
            caloriesKcal: String(nutrition.caloriesKcal ?? ""),
            proteinGrams: String(nutrition.proteinGrams ?? ""),
            fatGrams: String(nutrition.fatGrams ?? ""),
          },
        },
        { name: m.recipeNameRequired, nutrition: m.invalidNutrition },
      );
      const tagValues = showTags
        ? [...tags.map(({ text }) => text), draftTag]
            .map((tag) => tag.trim())
            .filter((tag) => tag.length > 0)
        : [];
      setSaving(true);
      await onSave(values, tagValues);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : m.saveError);
      setSaving(false);
    }
  }

  return (
    <Screen title={title} hideTitle>
      {error && (
        <div role="alert">
          <Text>{error}</Text>
        </div>
      )}
      <form ref={formRef} onSubmit={handleSubmit} aria-busy={saving}>
        <Stack gap="lg">
          <div role="presentation" onKeyDown={handleKeyDown} data-field-group>
            <fieldset className={`${styles.fields} ${styles.sections}`} disabled={saving}>
              <TextField
                label={m.recipeName}
                placeholder={m.recipeName}
                plain
                size="lg"
                value={name}
                onChange={setName}
                error={showInvalid && !name.trim() ? m.recipeNameRequired : undefined}
              />

              <TextField
                label={m.instructions}
                placeholder={m.instructions}
                plain
                multiline
                rows={14}
                value={instructions}
                onChange={setInstructions}
              />

              <div>
                {currIngredients.map(({ id, ...ingredient }) => (
                  <div key={id} className={styles.ingredient}>
                    <TextField
                      label={m.ingredientName}
                      placeholder={m.ingredientName}
                      plain
                      value={ingredient.name}
                      onChange={(value) => updateIngredient(id, { name: value })}
                    />
                    <TextField
                      label={m.ingredientAmount}
                      placeholder={m.ingredientAmount}
                      plain
                      value={ingredient.amount}
                      onChange={(value) => updateIngredient(id, { amount: value })}
                    />
                  </div>
                ))}
                <div className={styles.ingredient}>
                  <TextField
                    label={m.ingredientName}
                    placeholder={m.ingredientPlaceholder}
                    plain
                    value={draftIngredient.name}
                    onChange={(value) =>
                      setDraftIngredient((previous) => ({ ...previous, name: value }))
                    }
                    onSubmit={addDraftIngredient}
                    ref={draftNameRef}
                  />
                  <TextField
                    label={m.ingredientAmount}
                    placeholder={m.ingredientAmountPlaceholder}
                    plain
                    value={draftIngredient.amount}
                    onChange={(value) =>
                      setDraftIngredient((previous) => ({ ...previous, amount: value }))
                    }
                    onSubmit={addDraftIngredient}
                  />
                </div>
              </div>

              {showTags && (
                <fieldset className={styles.fields} aria-label={m.tags}>
                  {tags.map(({ id, text }) => (
                    <TextField
                      key={id}
                      label={m.tagName}
                      placeholder={m.tagName}
                      plain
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
                    value={draftTag}
                    onChange={setDraftTag}
                    onSubmit={addDraftTag}
                  />
                </fieldset>
              )}

              <fieldset className={styles.fields} aria-label={m.nutrition}>
                {nutritionFields.map(({ key, label }) => (
                  <NumberField
                    key={key}
                    label={label}
                    placeholder={label}
                    plain
                    value={nutrition[key]}
                    onChange={(value) =>
                      setNutrition((previous) => ({ ...previous, [key]: value }))
                    }
                    error={
                      showInvalid && (nutrition[key] ?? 0) < 0 ? m.invalidNutrition : undefined
                    }
                  />
                ))}
              </fieldset>
            </fieldset>
          </div>
          <Button onPress={() => formRef.current?.requestSubmit()} loading={saving}>
            {saving ? m.saving : submitLabel}
          </Button>
          {cancelHref && (
            <Link href={cancelHref} link={NextLink}>
              {m.cancel}
            </Link>
          )}
        </Stack>
      </form>
    </Screen>
  );
}
