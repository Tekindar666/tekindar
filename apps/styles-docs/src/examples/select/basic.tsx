import { useState } from "react";
import { Select } from "@tekindar/styles";

type Place = "fridge" | "freezer" | "shelf";

export default function PlaceSelect() {
  const [place, setPlace] = useState<Place | null>(null);

  return (
    <Select
      label="Where do you keep it?"
      placeholder="Pick a place"
      value={place}
      onChange={setPlace}
      options={[
        { value: "fridge", label: "Fridge" },
        { value: "freezer", label: "Freezer" },
        { value: "shelf", label: "Shelf" },
      ]}
    />
  );
}
