"use client";

import { use } from "react";
import { Link, Loading, Screen } from "@tekindar/styles";
import NextLink from "next/link";
import { useLocale } from "../../../LocaleProvider";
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

  if (recipe === undefined || tags === undefined) {
    return (
      <Screen title={m.editRecipe} hideTitle>
        <Loading label={m.loadingRecipe} />
      </Screen>
    );
  }
  if (recipe === null) {
    return (
      <Screen title={m.notFound}>
        <Link href="/recipe" link={NextLink}>
          {m.allRecipes}
        </Link>
      </Screen>
    );
  }

  return (
    <RecipeForm
      key={id}
      title={m.editRecipe}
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
  const { m } = useLocale();
  const { id } = use(params);
  return (
    <RecipeAccess title={m.editRecipe}>
      <EditRecipe key={id} id={id} />
    </RecipeAccess>
  );
}
