import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button, EmptyState, List, ListItem, Loading, Screen, TextField } from "@tekindar/styles";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { RequireAccount } from "../components/require-account";
import { Status } from "../components/status";
import { useAppLocale } from "../locale-context";

export default function PantryPage() {
  const { m } = useAppLocale();
  return (
    <RequireAccount title={m.pantry}>
      <PantryList />
    </RequireAccount>
  );
}

function PantryList() {
  const { m } = useAppLocale();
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
        verbatim
        value={draft}
        onChange={setDraft}
        onSubmit={() => void handleAdd()}
        error={addError}
      />
      {removeError && <Status isError>{removeError}</Status>}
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
