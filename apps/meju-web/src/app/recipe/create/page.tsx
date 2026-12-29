"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@convex/_generated/api";
import { useLocale } from "../../LocaleProvider";
import { RecipeAccess } from "../RecipeAccess";
import { RecipeForm } from "../RecipeForm";

export default function CreateRecipePage() {
  const { m } = useLocale();
  const createRecipe = useMutation(api.recipes.create);
  const router = useRouter();

  return (
    <RecipeAccess title={m.create}>
      <RecipeForm
        title={m.create}
        submitLabel={m.saveRecipe}
        showTags
        onSave={async (values, tags) => {
          const recipeId = await createRecipe({ ...values, tags });
          router.push(`/recipe/${recipeId}`);
        }}
      />
    </RecipeAccess>
  );
}
