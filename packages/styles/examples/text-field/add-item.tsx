import { useState } from "react";
import { Button, Text, TextField } from "@tekindar/styles";

export default function AddIngredient() {
  const [items, setItems] = useState(["eggs", "rice"]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function add() {
    const name = draft.trim().toLowerCase();
    if (!name) return setError("Type an ingredient first");
    if (items.includes(name)) return setError(`You already have ${name}`);
    setItems([...items, name]);
    setDraft("");
    setError("");
  }

  return (
    <>
      <TextField
        label="Add an ingredient"
        hint="One at a time"
        placeholder="tofu"
        value={draft}
        onChange={setDraft}
        onSubmit={add}
        error={error}
        action={<Button onPress={add}>Add</Button>}
      />
      <Text>{items.join(", ")}</Text>
    </>
  );
}
