import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { useLocales } from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  detectLocale,
  isLocale,
  languageNames,
  localeCookie,
  locales,
  messages,
  type Locale,
} from "@meju/i18n";

function Home() {
  const deviceLocales = useLocales();
  const [preference, setPreference] = useState<Locale | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const locale = preference ?? detectLocale(deviceLocales.map(({ languageTag }) => languageTag));
  const m = messages[locale];

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(localeCookie)
      .then((saved) => {
        if (active && isLocale(saved)) setPreference(saved);
      })
      .catch((error: unknown) => console.warn("Unable to read language preference", error))
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  async function selectLanguage(nextLocale: Locale) {
    setPreference(nextLocale);
    setSaving(true);
    try {
      await AsyncStorage.setItem(localeCookie, nextLocale);
    } catch (error) {
      console.warn("Unable to save language preference", error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.navbar}>
          <Text style={styles.brand}>Meju</Text>
          <View style={styles.languages} accessibilityLabel={m.language}>
            {locales.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityLabel={languageNames[value]}
                accessibilityState={{ selected: locale === value, disabled: !ready || saving }}
                disabled={!ready || saving}
                onPress={() => {
                  void selectLanguage(value);
                }}
                style={[styles.language, locale === value && styles.selected]}
              >
                <Text style={styles.languageText}>{languageNames[value]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.intro}>
          <Text style={styles.muted}>{m.mobileTagline}</Text>
          <Text style={styles.heading}>{m.mobileHeading}</Text>
          <Text style={styles.body}>{m.mobileBody}</Text>
          <Text style={styles.muted}>{m.mobileComingSoon}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Home />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#171b18" },
  content: { flexGrow: 1, padding: 24 },
  navbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
  },
  brand: { color: "#dce1dc", fontSize: 22, fontWeight: "700" },
  languages: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  language: {
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#46534a",
    borderRadius: 8,
  },
  selected: { backgroundColor: "#292929", borderColor: "#dce1dc" },
  languageText: { color: "#dce1dc", fontSize: 14 },
  intro: { flex: 1, justifyContent: "center", gap: 16, paddingVertical: 48 },
  heading: { color: "#dce1dc", fontSize: 32, fontWeight: "600" },
  body: { color: "#dce1dc", fontSize: 18, lineHeight: 28 },
  muted: { color: "#9aa89d", fontSize: 14, lineHeight: 22 },
});
