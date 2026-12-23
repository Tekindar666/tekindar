"use client";
import Link from "next/link";
import { useLocale } from "../LocaleProvider";
import { recipeValues, type RecipeValues } from "@meju/recipes";
import type { KeyboardEvent, SubmitEvent } from "react";
import { useRef, useState } from "react";
import styles from "./create/page.module.css";
import { navigateFields } from "./create/keyboard";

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
const ingredientRowClass = "m-0 grid min-w-0 grid-cols-2 gap-4 border-0 p-0";
const ingredientInputClass =
  "ml-0 pl-0 min-h-8 min-w-0 w-full border-0 outline-none bg-transparent font-[inherit] text-base italic text-inherit";
const nutritionInputClass =
  "ml-0 pl-0 min-h-8 min-w-0 w-full border-0 outline-none bg-transparent font-[inherit] text-base text-inherit [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

type Props = {
  initialRecipe?: RecipeValues;
  initialTags?: string[];
  onSave: (values: RecipeValues, tags: string[]) => Promise<void>;
  submitLabel: string;
  cancelHref?: string;
  showTags?: boolean;
};

export function RecipeForm({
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
  const draftNameRef = useRef<HTMLInputElement>(null);
  const [tags, setTags] = useState<Entry[]>(
    () => initialTags?.map((text, index) => ({ id: String(index), text })) ?? [],
  );
  const [draftTag, setDraftTag] = useState("");
  const [nutrition, setNutrition] = useState({
    caloriesKcal: initialRecipe?.caloriesKcal?.toString() ?? "",
    proteinGrams: initialRecipe?.proteinGrams?.toString() ?? "",
    fatGrams: initialRecipe?.fatGrams?.toString() ?? "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateIngredient(id: string, change: Partial<typeof emptyIngredient>) {
    setCurrIngredients((previous) =>
      previous.map((ingredient) =>
        ingredient.id === id ? { ...ingredient, ...change } : ingredient,
      ),
    );
  }

  function addDraftIngredient(event: KeyboardEvent<HTMLInputElement>) {
    navigateFields(event);
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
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

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    try {
      const values = recipeValues(
        {
          name,
          instructions,
          ingredients: [...currIngredients, draftIngredient],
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
              {currIngredients.map(({ id, ...ingredient }) => (
                <fieldset key={id} className={ingredientRowClass}>
                  <label htmlFor={`ingredient-${id}`} className="sr-only">
                    {m.ingredientName}
                  </label>
                  <input
                    disabled={saving}
                    id={`ingredient-${id}`}
                    onKeyDown={navigateFields}
                    name="ingredientName"
                    placeholder={m.ingredientName}
                    className={ingredientInputClass}
                    value={ingredient.name}
                    onChange={(event) => updateIngredient(id, { name: event.target.value })}
                  />
                  <label htmlFor={`ingredient-${id}-amount`} className="sr-only">
                    {m.ingredientAmount}
                  </label>
                  <input
                    disabled={saving}
                    id={`ingredient-${id}-amount`}
                    onKeyDown={navigateFields}
                    name="ingredientAmount"
                    placeholder={m.ingredientAmount}
                    className={ingredientInputClass}
                    value={ingredient.amount}
                    onChange={(event) => updateIngredient(id, { amount: event.target.value })}
                  />
                </fieldset>
              ))}

              <fieldset className={ingredientRowClass}>
                <label htmlFor="ingredient-draft" className="sr-only">
                  {m.ingredientName}
                </label>
                <input
                  ref={draftNameRef}
                  disabled={saving}
                  id="ingredient-draft"
                  name="ingredientName"
                  placeholder={m.ingredientPlaceholder}
                  className={ingredientInputClass}
                  value={draftIngredient.name}
                  onChange={(event) =>
                    setDraftIngredient((previous) => ({ ...previous, name: event.target.value }))
                  }
                  onKeyDown={addDraftIngredient}
                />
                <label htmlFor="ingredient-draft-amount" className="sr-only">
                  {m.ingredientAmount}
                </label>
                <input
                  disabled={saving}
                  id="ingredient-draft-amount"
                  name="ingredientAmount"
                  placeholder={m.ingredientAmountPlaceholder}
                  className={ingredientInputClass}
                  value={draftIngredient.amount}
                  onChange={(event) =>
                    setDraftIngredient((previous) => ({ ...previous, amount: event.target.value }))
                  }
                  onKeyDown={addDraftIngredient}
                />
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

            <fieldset className="m-0 grid min-w-0 gap-0 border-0 p-0">
              <legend className="sr-only">{m.nutrition}</legend>
              {nutritionFields.map(({ key, label }) => (
                <div key={key} className="grid gap-2">
                  <label htmlFor={`recipe-${key}`} className="sr-only">
                    {label}
                  </label>
                  <input
                    disabled={saving}
                    id={`recipe-${key}`}
                    onKeyDown={navigateFields}
                    type="number"
                    name={key}
                    placeholder={label}
                    min={0}
                    step="any"
                    inputMode="decimal"
                    className={nutritionInputClass}
                    value={nutrition[key]}
                    onChange={(event) => {
                      const value = event.target.value;
                      setNutrition((previous) => ({ ...previous, [key]: value }));
                    }}
                  />
                </div>
              ))}
            </fieldset>
          </div>
          <button
            disabled={saving}
            type="submit"
            className="min-h-11 cursor-pointer justify-self-start rounded-md border-0 bg-transparent py-2 font-[inherit] text-xl font-semibold text-inherit hover:underline active:opacity-[0.72]"
          >
            {saving ? m.saving : submitLabel}
          </button>
          {cancelHref && <Link href={cancelHref}>{m.cancel}</Link>}
        </form>
      </div>
    </main>
  );
}
