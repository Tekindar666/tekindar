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
  const tags = useQuery(api.tags.listForRecipe, { recipeId: id });
  const updateRecipe = useMutation(api.recipes.update);
  const router = useRouter();

  if (recipe === undefined || tags === undefined) return <output>{m.loadingRecipe}</output>;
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
      initialTags={tags}
      showTags
      submitLabel={m.saveChanges}
      cancelHref={`/recipe/${id}`}
      onSave={async (values, nextTags) => {
        await updateRecipe({ recipeId: recipe._id, ...values, tags: nextTags });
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
