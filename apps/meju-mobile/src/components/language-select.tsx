import { languageNames, locales, type Locale } from "@meju/i18n";
import { Select } from "@tekindar/styles";
import { useState } from "react";
import { useAppLocale } from "../locale-context";

const options = locales.map((value) => ({ value, label: languageNames[value] }));

export function LanguageSelect() {
  const { locale, savedLocale, m, setLocale, loadFailed } = useAppLocale();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function select(next: Locale) {
    if (saving) return;
    setSaving(true);
    setFailed(false);
    try {
      await setLocale(next);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Select
      label={m.language}
      // A Select ignores picking its own value. While nothing is saved, the language in use is only
      // the placeholder, so it can still be picked and saved.
      value={savedLocale}
      placeholder={languageNames[locale]}
      onChange={(next) => void select(next)}
      options={options}
      cancelLabel={m.cancel}
      disabled={saving}
      error={failed ? m.languageSaveError : loadFailed ? m.languageLoadError : undefined}
    />
  );
}
