import { useState } from "react";
import { Switch } from "@tekindar/styles";

export default function Reminders() {
  const [reminders, setReminders] = useState(true);
  const [sounds, setSounds] = useState(false);

  return (
    <>
      <Switch label="Dinner reminders" on={reminders} onChange={setReminders} />
      <Switch label="Sounds" on={sounds} onChange={setSounds} disabled={!reminders} />
    </>
  );
}
