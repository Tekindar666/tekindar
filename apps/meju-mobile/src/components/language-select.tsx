import { languageNames, locales, type Locale } from "@meju/i18n";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useAppLocale } from "../locale-context";
import { layoutStyles, tokens } from "../theme";
import { AppText } from "./app-ui";

export function LanguageSelect() {
  const { locale, m, setLocale, loadFailed } = useAppLocale();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function select(next: Locale) {
    if (saving) return;
    setSaving(true);
    setFailed(false);
    try {
      await setLocale(next);
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={layoutStyles.field}>
      <AppText variant="label">{m.language}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={m.language}
        accessibilityValue={{ text: languageNames[locale] }}
        accessibilityState={{ expanded: open, disabled: saving, busy: saving }}
        disabled={saving}
        onPress={() => setOpen((previous) => !previous)}
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
      >
        <AppText>{languageNames[locale]}</AppText>
        <AppText accessible={false} variant="muted">
          {open ? "▴" : "▾"}
        </AppText>
      </Pressable>
      {open && (
        <View accessibilityRole="radiogroup" accessibilityLabel={m.language} style={styles.menu}>
          {locales.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={languageNames[option]}
              accessibilityState={{ checked: option === locale, disabled: saving }}
              disabled={saving}
              onPress={() => {
                void select(option);
              }}
              style={({ pressed }) => [
                styles.option,
                option === locale && styles.selected,
                pressed && styles.pressed,
              ]}
            >
              <AppText>{languageNames[option]}</AppText>
              {option === locale && <AppText accessible={false}>✓</AppText>}
            </Pressable>
          ))}
        </View>
      )}
      {(failed || loadFailed) && (
        <AppText accessibilityRole="alert">
          {failed ? m.languageSaveError : m.languageLoadError}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    ...layoutStyles.input,
    borderWidth: 1,
    borderColor: tokens.color.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacing[4],
  },
  menu: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.surface,
    overflow: "hidden",
  },
  option: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: tokens.spacing[3],
    paddingVertical: tokens.spacing[2],
  },
  selected: { backgroundColor: tokens.color.navigationPill },
  pressed: { opacity: 0.72 },
});
