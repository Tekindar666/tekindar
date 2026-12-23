"use client";

import { useState, type SubmitEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button, ChronologicalList, ReadingPage } from "@meju/ui";
import { useLocale } from "../LocaleProvider";
import { RecipeAccess } from "../recipe/RecipeAccess";

function PantryList() {
  const { m } = useLocale();
  const items = useQuery(api.pantry.listMine);
  const addItem = useMutation(api.pantry.add);
  const removeItem = useMutation(api.pantry.remove);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  async function handleAdd(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    setError("");
    setDraft("");
    try {
      await addItem({ name });
    } catch {
      setDraft(name);
      setError(m.pantryAddError);
    }
  }

  async function handleRemove(itemId: Id<"pantryItems">) {
    setError("");
    try {
      await removeItem({ itemId });
    } catch {
      setError(m.pantryRemoveError);
    }
  }

  return (
    <>
      <form onSubmit={handleAdd} className="mb-6">
        <label htmlFor="pantry-draft" className="sr-only">
          {m.pantryItemName}
        </label>
        <input
          id="pantry-draft"
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={m.pantryPlaceholder}
          autoComplete="off"
          className="ml-0 pl-0 min-h-11 min-w-0 w-full border-0 outline-none bg-transparent font-[inherit] text-xl text-[#dce1dc]"
        />
      </form>
      {error && <p role="alert">{error}</p>}
      {items === undefined ? (
        <output>{m.loadingPantry}</output>
      ) : items.length === 0 ? (
        <p>{m.pantryEmpty}</p>
      ) : (
        <ChronologicalList>
          {items.map(({ _id: id, name }) => (
            <li key={id}>
              <span>{name}</span>
              <Button
                variant="quiet"
                aria-label={`${m.removePantryItem} ${name}`}
                onClick={() => void handleRemove(id)}
              >
                {m.removePantryItem}
              </Button>
            </li>
          ))}
        </ChronologicalList>
      )}
    </>
  );
}

export default function PantryPage() {
  const { m } = useLocale();
  return (
    <ReadingPage aria-label={m.pantry}>
      <RecipeAccess>
        <PantryList />
      </RecipeAccess>
    </ReadingPage>
  );
}
