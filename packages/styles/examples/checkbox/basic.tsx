import { useState } from "react";
import { Checkbox } from "@tekindar/styles";

export default function Equipment() {
  const [hasOven, setHasOven] = useState(true);
  const [hasWok, setHasWok] = useState(false);

  return (
    <>
      <Checkbox label="Oven" on={hasOven} onChange={setHasOven} />
      <Checkbox label="Wok" on={hasWok} onChange={setHasWok} />
      <Checkbox label="Smoker (coming soon)" disabled on={false} onChange={() => {}} />
    </>
  );
}
