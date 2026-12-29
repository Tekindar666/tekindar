import { Button, EmptyState } from "@tekindar/styles";

export default function EmptyPantry() {
  return (
    <EmptyState
      title="Nothing here yet"
      hint="Add what you have at home."
      action={<Button onPress={() => {}}>Add an ingredient</Button>}
    />
  );
}
