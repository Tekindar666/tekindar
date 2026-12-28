import { useState } from "react";
import { NumberField } from "@tekindar/styles";

export default function Servings() {
  const [servings, setServings] = useState<number | null>(2);

  return (
    <NumberField
      label="Servings"
      value={servings}
      onChange={setServings}
      error={servings === null ? "How many people are eating?" : undefined}
      style={{ maxWidth: 200 }}
    />
  );
}
