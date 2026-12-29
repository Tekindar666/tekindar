import { detectLocale, messages, type Locale } from "@meju/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Loading, Screen } from "@tekindar/styles";
import { useLocales } from "expo-localization";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { readLanguage, saveLanguage } from "./locale-preference";

type LanguageContext = {
  locale: Locale;
  /** The language picked in Settings. Null while the app follows the device. */
  savedLocale: Locale | null;
  m: (typeof messages)[Locale];
  setLocale: (locale: Locale) => Promise<void>;
  loadFailed: boolean;
};

const LocaleContext = createContext<LanguageContext | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const deviceLocale = detectLocale(useLocales().map(({ languageTag }) => languageTag));
  const [savedLocale, setSavedLocale] = useState<Locale | null>(null);
  const [ready, setReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const locale = savedLocale ?? deviceLocale;

  useEffect(() => {
    let active = true;
    void readLanguage(AsyncStorage)
      .then(
        (saved) => {
          if (active) setSavedLocale(saved);
        },
        () => {
          if (active) setLoadFailed(true);
        },
      )
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  async function setLocale(next: Locale) {
    await saveLanguage(AsyncStorage, next);
    setSavedLocale(next);
    setLoadFailed(false);
  }

  const m = messages[locale];

  if (!ready) {
    return (
      <Screen title={m.recipes} hideTitle>
        <Loading label={m.loading} />
      </Screen>
    );
  }

  return (
    <LocaleContext.Provider value={{ locale, savedLocale, m, setLocale, loadFailed }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useAppLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useAppLocale must be used within LocaleProvider");
  return value;
}
