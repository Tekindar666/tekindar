"use client";

import { use } from "react";
import { useLocale } from "../../../LocaleProvider";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@convex/_generated/api";
import { RecipeAccess } from "../../RecipeAccess";
import { RecipeForm } from "../../RecipeForm";

function EditRecipe({ id }: { id: string }) {
  const { m } = useLocale();
  const recipe = useQuery(api.recipes.getMine, { recipeId: id });
  const updateRecipe = useMutation(api.recipes.update);
  const router = useRouter();

  if (recipe === undefined) return <output>{m.loadingRecipe}</output>;
  if (recipe === null)
    return (
      <main>
        <h1>{m.notFound}</h1>
        <Link href="/recipe">{m.allRecipes}</Link>
      </main>
    );

  return (
    <RecipeForm
      key={id}
      initialRecipe={recipe}
      submitLabel={m.saveChanges}
      cancelHref={`/recipe/${id}`}
      onSave={async (values) => {
        await updateRecipe({ recipeId: recipe._id, ...values });
        router.push(`/recipe/${id}`);
      }}
    />
  );
}

export default function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <RecipeAccess>
      <EditRecipe key={id} id={id} />
    </RecipeAccess>
  );
}
