import { useState } from "react";
import { TextField } from "@tekindar/styles";

export default function Notes() {
  const [notes, setNotes] = useState("");

  return (
    <TextField
      label="Notes"
      placeholder="Less salt next time"
      multiline
      value={notes}
      onChange={setNotes}
    />
  );
}
