import { useState } from "react";
import { Button, Dialog, toast } from "@tekindar/styles";

export default function RemoveEggs() {
  const [removing, setRemoving] = useState(false);

  function remove() {
    setRemoving(false);
    toast("Removed eggs");
  }

  return (
    <>
      <Button variant="danger" onPress={() => setRemoving(true)}>
        Remove eggs
      </Button>
      {removing && (
        <Dialog
          title="Remove eggs?"
          confirm="Remove"
          danger
          onConfirm={remove}
          onCancel={() => setRemoving(false)}
        >
          Recipes that need them will show them as missing.
        </Dialog>
      )}
    </>
  );
}
