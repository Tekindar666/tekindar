import { useState } from "react";
import { Button } from "@tekindar/styles";

export default function SaveButton() {
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setSaving(false);
  }

  return (
    <Button loading={saving} onPress={save}>
      {saving ? "Saving" : "Save recipe"}
    </Button>
  );
}
