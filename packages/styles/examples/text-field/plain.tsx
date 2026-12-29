import { useRef, useState } from "react";
import { TextField, type TextFieldRef } from "@tekindar/styles";

export default function RecipeDraft() {
  const [name, setName] = useState("");
  const [steps, setSteps] = useState("");
  const stepsRef = useRef<TextFieldRef>(null);

  return (
    <>
      <TextField
        label="Recipe name"
        placeholder="Recipe name"
        plain
        size="lg"
        value={name}
        onChange={setName}
        onSubmit={() => stepsRef.current?.focus()}
      />
      <TextField
        label="Instructions"
        placeholder="Instructions"
        plain
        multiline
        rows={6}
        value={steps}
        onChange={setSteps}
        ref={stepsRef}
      />
    </>
  );
}
