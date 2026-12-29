"use client";

import { useState } from "react";
import {
  Button,
  EmptyState,
  List,
  ListItem,
  Loading,
  Screen,
  Text,
  TextField,
} from "@tekindar/styles";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useLocale } from "../LocaleProvider";
import { RecipeAccess } from "../recipe/RecipeAccess";

function PantryList() {
  const { m } = useLocale();
  const items = useQuery(api.pantry.listMine);
  const addItem = useMutation(api.pantry.add);
  const removeItem = useMutation(api.pantry.remove);
  const [draft, setDraft] = useState("");
  const [addError, setAddError] = useState("");
  const [removeError, setRemoveError] = useState("");

  function clearErrors() {
    setAddError("");
    setRemoveError("");
  }

  async function handleAdd() {
    const name = draft.trim();
    if (!name) return;
    clearErrors();
    setDraft("");
    try {
      await addItem({ name });
    } catch {
      setDraft(name);
      setAddError(m.pantryAddError);
    }
  }

  async function handleRemove(itemId: Id<"pantryItems">) {
    clearErrors();
    try {
      await removeItem({ itemId });
    } catch {
      setRemoveError(m.pantryRemoveError);
    }
  }

  return (
    <Screen title={m.pantry} hideTitle>
      <TextField
        label={m.pantryItemName}
        placeholder={m.pantryPlaceholder}
        plain
        size="lg"
        value={draft}
        onChange={setDraft}
        onSubmit={() => void handleAdd()}
        error={addError}
      />
      {removeError && (
        <div role="alert">
          <Text>{removeError}</Text>
        </div>
      )}
      {items === undefined ? (
        <Loading label={m.loadingPantry} />
      ) : items.length === 0 ? (
        <EmptyState title={m.pantryEmpty} />
      ) : (
        <List>
          {items.map(({ _id: id, name }) => (
            <ListItem key={id} title={name}>
              <Button
                variant="quiet"
                label={`${m.removePantryItem} ${name}`}
                onPress={() => void handleRemove(id)}
              >
                {m.removePantryItem}
              </Button>
            </ListItem>
          ))}
        </List>
      )}
    </Screen>
  );
}

export default function PantryPage() {
  const { m } = useLocale();
  return (
    <RecipeAccess title={m.pantry}>
      <PantryList />
    </RecipeAccess>
  );
}
