import { Button, toast } from "@tekindar/styles";

export default function SaveWithToast() {
  return <Button onPress={() => toast("Saved the recipe")}>Save</Button>;
}
