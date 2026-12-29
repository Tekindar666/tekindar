import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { RecipeForm } from "../components/recipe-form";
import { RequireAccount } from "../components/require-account";
import { useAppLocale } from "../locale-context";

export default function CreatePage() {
  const { m } = useAppLocale();
  const createRecipe = useMutation(api.recipes.create);
  return (
    <RequireAccount title={m.create}>
      <RecipeForm
        title={m.create}
        submitLabel={m.saveRecipe}
        onSave={(values, tags) => createRecipe({ ...values, tags })}
      />
    </RequireAccount>
  );
}
