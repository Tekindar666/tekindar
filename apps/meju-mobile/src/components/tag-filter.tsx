import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useRecipeLocale } from "../recipe-context";
import { layoutStyles, tokens } from "../theme";
import { AppText } from "./app-ui";

export function TagFilter({
  tags,
  value,
  onChange,
  disabled = false,
}: {
  tags: string[];
  value: string;
  onChange: (tag: string) => void;
  disabled?: boolean;
}) {
  const { m } = useRecipeLocale();
  const [open, setOpen] = useState(false);
  const expanded = open && !disabled;

  return (
    <View style={layoutStyles.field}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={m.filterByTag}
        accessibilityValue={{ text: value || m.allTags }}
        accessibilityState={{ expanded, disabled }}
        disabled={disabled}
        onPress={() => setOpen((previous) => !previous)}
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
      >
        <AppText style={styles.triggerName} numberOfLines={1}>
          {value || m.allTags}
        </AppText>
        <AppText accessible={false} variant="muted">
          {expanded ? "▴" : "▾"}
        </AppText>
      </Pressable>
      {expanded && (
        <ScrollView style={styles.menu} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
          <View accessibilityRole="radiogroup" accessibilityLabel={m.filterByTag}>
            {["", ...tags].map((tag) => (
              <Pressable
                key={tag}
                accessibilityRole="radio"
                accessibilityLabel={tag || m.allTags}
                accessibilityState={{ checked: tag === value }}
                onPress={() => {
                  onChange(tag);
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.option,
                  tag === value && styles.selected,
                  pressed && styles.pressed,
                ]}
              >
                <AppText style={styles.name}>{tag || m.allTags}</AppText>
                {tag === value && <AppText accessible={false}>✓</AppText>}
              </Pressable>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[2],
  },
  triggerName: { flexShrink: 1 },
  menu: {
    maxHeight: 240,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.surface,
  },
  option: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacing[4],
    paddingHorizontal: tokens.spacing[3],
    paddingVertical: tokens.spacing[2],
  },
  name: { flex: 1 },
  selected: { backgroundColor: tokens.color.navigationPill },
  pressed: { opacity: 0.72 },
});
