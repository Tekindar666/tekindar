import { useState } from "react";
import { Toggle } from "@tekindar/styles";

export default function FridgeFilter() {
  const [fridgeOnly, setFridgeOnly] = useState(false);

  return (
    <Toggle on={fridgeOnly} onChange={setFridgeOnly}>
      fridge only
    </Toggle>
  );
}
