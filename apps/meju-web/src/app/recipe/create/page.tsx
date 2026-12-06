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
    <RecipeAccess>
      <RecipeForm
        submitLabel={m.saveRecipe}
        onSave={async (values) => {
          const recipeId = await createRecipe(values);
          router.push(`/recipe/${recipeId}`);
        }}
      />
    </RecipeAccess>
  );
}
