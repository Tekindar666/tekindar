"use client";

import { use } from "react";
import { ingredientsAtHome } from "@meju/i18n";
import { useLocale } from "../../LocaleProvider";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { ReadingPage } from "@meju/ui";
import { RecipeAccess } from "../RecipeAccess";
import { RecipeDate } from "../RecipeDate";
import { normalize } from "../can-make";
import styles from "./page.module.css";

function RecipeContent({ id }: { id: string }) {
  const { locale, m } = useLocale();
  const recipe = useQuery(api.recipes.getMine, {
    recipeId: id,
  });
  const tags = useQuery(api.tags.listForRecipe, { recipeId: id });
  const pantry = useQuery(api.pantry.listMine);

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
  const have = pantry?.length ? new Set(pantry.map(({ name }) => normalize(name))) : undefined;
  const ingredients = recipe.ingredients.map((ingredient) => ({
    ...ingredient,
    inPantry: have?.has(normalize(ingredient.name)),
  }));
  const atHome = ingredients.filter(({ inPantry }) => inPantry).length;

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
      <div
        className={
          ingredients.length > 0 ? `${styles.layout} ${styles.withSidebar}` : styles.layout
        }
      >
        {ingredients.length > 0 && (
          <section className={styles.sidebar} aria-labelledby="ingredients-heading">
            <h2 id="ingredients-heading" className={styles.sidebarHeading}>
              {m.ingredients}
            </h2>
            <ul className={styles.ingredients}>
              {ingredients.map(({ name, amount, inPantry }, index) => (
                <li key={`${name}-${index}`}>
                  <span className={styles.mark} aria-hidden="true">
                    {inPantry && "✓"}
                  </span>
                  <span className={have && !inPantry ? styles.missing : undefined}>
                    {name}
                    {have && (
                      <span className="sr-only"> {inPantry ? m.inPantry : m.notInPantry}</span>
                    )}
                  </span>
                  {amount && <span className={styles.amount}>{amount}</span>}
                </li>
              ))}
            </ul>
            {have && (
              <p className={styles.pantrySummary}>
                {ingredientsAtHome(locale, atHome, ingredients.length)}
              </p>
            )}
          </section>
        )}
        <div className={styles.main}>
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
    <ReadingPage className={styles.page}>
      <RecipeAccess>
        <RecipeContent id={id} />
      </RecipeAccess>
    </ReadingPage>
  );
}
