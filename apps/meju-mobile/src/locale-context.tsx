import { detectLocale, messages, type Locale } from "@meju/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocales } from "expo-localization";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { readLanguage, saveLanguage } from "./locale-preference";
import { layoutStyles, tokens } from "./theme";

type LanguageContext = {
  locale: Locale;
  m: (typeof messages)[Locale];
  setLocale: (locale: Locale) => Promise<void>;
  loadFailed: boolean;
};

const LocaleContext = createContext<LanguageContext | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const deviceLocale = detectLocale(useLocales().map(({ languageTag }) => languageTag));
  const [preference, setPreference] = useState<Locale | null>(null);
  const [ready, setReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const locale = preference ?? deviceLocale;

  useEffect(() => {
    let active = true;
    void readLanguage(AsyncStorage)
      .then(
        (saved) => {
          if (active) setPreference(saved);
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
    setPreference(next);
    setLoadFailed(false);
  }

  if (!ready)
    return (
      <View style={layoutStyles.loading}>
        <ActivityIndicator
          color={tokens.color.muted}
          accessibilityLabel={messages[locale].loading}
        />
      </View>
    );

  return (
    <LocaleContext.Provider value={{ locale, m: messages[locale], setLocale, loadFailed }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useAppLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useAppLocale must be used within LocaleProvider");
  return value;
}
