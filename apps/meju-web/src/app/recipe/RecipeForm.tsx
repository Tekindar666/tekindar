"use client";
import Link from "next/link";
import { useLocale } from "../LocaleProvider";
import { recipeValues, type RecipeValues } from "@meju/recipes";
import type { SubmitEvent } from "react";
import { useState } from "react";
import { NumberField } from "@meju/ui";
import styles from "./create/page.module.css";
import { navigateFields } from "./create/keyboard";

type Entry = {
  id: string;
  text: string;
};

type Props = {
  initialRecipe?: RecipeValues;
  onSave: (values: RecipeValues, tags: string[]) => Promise<void>;
  submitLabel: string;
  cancelHref?: string;
  showTags?: boolean;
};

export function RecipeForm({
  initialRecipe,
  onSave,
  submitLabel,
  cancelHref,
  showTags = false,
}: Props) {
  const { m } = useLocale();
  const nutritionFields = [
    { key: "caloriesKcal", label: m.calories, unit: m.kcal },
    { key: "proteinGrams", label: m.protein, unit: m.grams },
    { key: "fatGrams", label: m.fat, unit: m.grams },
  ] as const;
  const [name, setName] = useState(initialRecipe?.name ?? "");
  const [instructions, setInstructions] = useState(initialRecipe?.instructions ?? "");
  const [currIngredients, setCurrIngredients] = useState<Entry[]>(
    () => initialRecipe?.ingredients.map((text, index) => ({ id: String(index), text })) ?? [],
  );
  const [draftIngredient, setDraftIngredient] = useState("");
  const [tags, setTags] = useState<Entry[]>([]);
  const [draftTag, setDraftTag] = useState("");
  const [nutrition, setNutrition] = useState({
    caloriesKcal: initialRecipe?.caloriesKcal?.toString() ?? "",
    proteinGrams: initialRecipe?.proteinGrams?.toString() ?? "",
    fatGrams: initialRecipe?.fatGrams?.toString() ?? "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    try {
      const values = recipeValues(
        {
          name,
          instructions,
          ingredients: [...currIngredients.map(({ text }) => text), draftIngredient],
          nutrition,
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
    <main className="flex flex-col items-center text-[#dce1dc]">
      <div className="w-full max-w-[640px] px-5 pb-8 min-[720px]:px-8">
        {error && <p role="alert">{error}</p>}
        <form className={styles.form} onSubmit={handleSubmit} aria-busy={saving}>
          <div className={styles.recipe} data-field-group>
            <div className="grid gap-2">
              <label htmlFor="recipe-name" className="sr-only">
                {m.recipeName}
              </label>
              <input
                disabled={saving}
                id="recipe-name"
                onKeyDown={navigateFields}
                required
                placeholder={m.recipeName}
                name="name"
                className="ml-0 pl-0 min-h-11 min-w-0 w-full border-0 outline-none bg-transparent font-[inherit] text-2xl text-[#dce1dc] "
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="recipe-instructions" className="sr-only">
                {m.instructions}
              </label>

              <textarea
                disabled={saving}
                id="recipe-instructions"
                onKeyDown={navigateFields}
                name="instructions"
                placeholder={m.instructions}
                className="ml-0 pl-0 h-[50dvh] min-h-[180px] min-w-0 w-full resize-y border-0 outline-none bg-transparent font-[inherit] text-base text-inherit"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />
            </div>

            <div className="grid gap-0">
              {currIngredients.map(({ id, text }) => {
                return (
                  <fieldset key={id} className="m-0 min-w-0 rounded-[10px] border-0 p-0">
                    <div className="grid gap-0">
                      <div className="grid gap-2">
                        <label htmlFor={`ingredient-${id}`} className="sr-only">
                          {m.ingredientName}
                        </label>
                        <input
                          disabled={saving}
                          id={`ingredient-${id}`}
                          onKeyDown={navigateFields}
                          name="ingredientName"
                          placeholder={m.ingredientName}
                          className="ml-0 pl-0 min-h-8 min-w-0 w-full border-0 outline-none bg-transparent font-[inherit] text-base italic text-inherit"
                          value={text}
                          onChange={(e) => {
                            const updatedText = e.target.value;

                            setCurrIngredients((previous) =>
                              previous.map((ingredient) =>
                                ingredient.id === id
                                  ? { ...ingredient, text: updatedText }
                                  : ingredient,
                              ),
                            );
                          }}
                        />
                      </div>
                    </div>
                  </fieldset>
                );
              })}

              <fieldset className="m-0 min-w-0 rounded-[10px] border-0 p-0">
                <div className="grid gap-0">
                  <div className="grid gap-2">
                    <label htmlFor="ingredient-draft" className="sr-only">
                      {m.ingredientName}
                    </label>
                    <input
                      disabled={saving}
                      id="ingredient-draft"
                      name="ingredientName"
                      placeholder={m.ingredientPlaceholder}
                      className="ml-0 pl-0 min-h-8 min-w-0 w-full border-0 outline-none bg-transparent font-[inherit] text-base italic text-inherit"
                      value={draftIngredient}
                      onChange={(event) => setDraftIngredient(event.target.value)}
                      onKeyDown={(event) => {
                        navigateFields(event);
                        if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                        event.preventDefault();
                        const text = draftIngredient.trim();
                        if (!text) return;
                        const ingredient = {
                          id: crypto.randomUUID(),
                          text,
                        };
                        setCurrIngredients((previous) => [...previous, ingredient]);
                        setDraftIngredient("");
                      }}
                    />
                  </div>
                </div>
              </fieldset>
            </div>

            {showTags && (
              <fieldset className="m-0 grid min-w-0 gap-0 border-0 p-0">
                <legend className="sr-only">{m.tags}</legend>
                {tags.map(({ id, text }) => (
                  <div key={id} className="grid gap-2">
                    <label htmlFor={`tag-${id}`} className="sr-only">
                      {m.tagName}
                    </label>
                    <input
                      disabled={saving}
                      id={`tag-${id}`}
                      onKeyDown={navigateFields}
                      name="tag"
                      placeholder={m.tagName}
                      className="ml-0 pl-0 min-h-8 min-w-0 w-full border-0 outline-none bg-transparent font-[inherit] text-base text-inherit"
                      value={text}
                      onChange={(event) => {
                        const updatedText = event.target.value;
                        setTags((previous) =>
                          previous.map((tag) =>
                            tag.id === id ? { ...tag, text: updatedText } : tag,
                          ),
                        );
                      }}
                    />
                  </div>
                ))}
                <div className="grid gap-2">
                  <label htmlFor="tag-draft" className="sr-only">
                    {m.tagName}
                  </label>
                  <input
                    disabled={saving}
                    id="tag-draft"
                    name="tag"
                    placeholder={m.tagPlaceholder}
                    className="ml-0 pl-0 min-h-8 min-w-0 w-full border-0 outline-none bg-transparent font-[inherit] text-base text-inherit"
                    value={draftTag}
                    onChange={(event) => setDraftTag(event.target.value)}
                    onKeyDown={(event) => {
                      navigateFields(event);
                      if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                      event.preventDefault();
                      const text = draftTag.trim();
                      if (!text) return;
                      setTags((previous) => [...previous, { id: crypto.randomUUID(), text }]);
                      setDraftTag("");
                    }}
                  />
                </div>
              </fieldset>
            )}
          </div>

          <aside className={styles.nutrition} aria-label={m.nutrition} data-field-group>
            <div className={styles.fields}>
              {nutritionFields.map(({ key, label, unit }) => (
                <NumberField
                  disabled={saving}
                  key={key}
                  onKeyDown={navigateFields}
                  name={key}
                  label={label}
                  unit={unit}
                  style={{ fontSize: 18 }}
                  min={0}
                  step="any"
                  inputMode="decimal"
                  value={nutrition[key]}
                  onChange={(event) => {
                    const value = event.target.value;
                    setNutrition((previous) => ({ ...previous, [key]: value }));
                  }}
                />
              ))}
            </div>
          </aside>
          <button
            disabled={saving}
            type="submit"
            className={`${styles.save} min-h-11 cursor-pointer justify-self-start rounded-md border-0 bg-transparent py-2 font-[inherit] text-xl font-semibold text-inherit hover:underline active:opacity-[0.72]`}
          >
            {saving ? m.saving : submitLabel}
          </button>
          {cancelHref && <Link href={cancelHref}>{m.cancel}</Link>}
        </form>
      </div>
    </main>
  );
}
