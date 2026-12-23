"use client";

import { use } from "react";
import { useLocale } from "../../LocaleProvider";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { ReadingPage } from "@meju/ui";
import { RecipeAccess } from "../RecipeAccess";
import { RecipeDate } from "../RecipeDate";
import styles from "./page.module.css";

function RecipeContent({ id }: { id: string }) {
  const { locale, m } = useLocale();
  const recipe = useQuery(api.recipes.getMine, {
    recipeId: id,
  });
  const tags = useQuery(api.tags.listForRecipe, { recipeId: id });

  if (recipe === undefined) return <output>{m.loadingRecipe}</output>;
  if (recipe === null) {
    return (
      <>
        <h1>{m.notFound}</h1>
        <Link href="/recipe">{m.allRecipes}</Link>
      </>
    );
  }

  const { _creationTime: createdAt } = recipe;
  const nutrition = [
    { label: m.calories, value: recipe.caloriesKcal, unit: m.kcal },
    { label: m.protein, value: recipe.proteinGrams, unit: m.grams },
    { label: m.fat, value: recipe.fatGrams, unit: m.grams },
  ].filter(({ value }) => value !== undefined);

  return (
    <article>
      <header className={styles.header}>
        <h1>{recipe.name}</h1>
        <RecipeDate timestamp={createdAt} />
        {tags && tags.length > 0 && (
          <ul className={styles.tags} aria-label={m.tags}>
            {tags.map((tag, index) => (
              <li key={`${tag}-${index}`}>{tag}</li>
            ))}
          </ul>
        )}
        <Link href={`/recipe/${id}/edit`}>{m.editRecipe}</Link>
      </header>
      <div className={styles.content}>
        {recipe.ingredients.length > 0 && (
          <section aria-label={m.ingredients}>
            <ul className={styles.ingredients}>
              {recipe.ingredients.map(({ name, amount }, index) => (
                <li key={`${name}-${index}`}>
                  {name}
                  {amount && <span className={styles.amount}> · {amount}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
        {recipe.instructions && (
          <section aria-label={m.instructions}>
            <p className={styles.instructions}>{recipe.instructions}</p>
          </section>
        )}
        {nutrition.length > 0 && (
          <dl className={styles.nutrition} aria-label={m.nutrition}>
            {nutrition.map(({ label, value, unit }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {new Intl.NumberFormat(locale).format(value!)} {unit}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <Link className={styles.backLink} href="/recipe">
        {m.allRecipes}
      </Link>
    </article>
  );
}

export default function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <ReadingPage>
      <RecipeAccess>
        <RecipeContent id={id} />
      </RecipeAccess>
    </ReadingPage>
  );
}
