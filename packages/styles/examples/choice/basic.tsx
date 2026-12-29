import { useState } from "react";
import { Choice } from "@tekindar/styles";

type Language = "en" | "zh";

export default function LanguageChoice() {
  const [language, setLanguage] = useState<Language>("en");

  return (
    <Choice
      label="Language"
      value={language}
      onChange={setLanguage}
      options={[
        { value: "en", label: "English" },
        { value: "zh", label: "中文" },
      ]}
    />
  );
}
