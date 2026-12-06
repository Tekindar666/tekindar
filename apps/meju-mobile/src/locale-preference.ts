import { isLocale, type Locale } from "@meju/i18n";

const storageKey = "meju-locale";

type LanguageStorage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<unknown>;
};

export async function readLanguage(storage: LanguageStorage): Promise<Locale | null> {
  const value = await storage.getItem(storageKey);
  return isLocale(value) ? value : null;
}

export async function saveLanguage(storage: LanguageStorage, locale: Locale): Promise<void> {
  await storage.setItem(storageKey, locale);
}
