import { useEffect, useState, type ReactNode } from "react";
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  Text as NativeText,
  useWindowDimensions,
  View,
} from "react-native";
import { font } from "../font";
import { useTheme } from "../Theme/Theme";
import { fontSize, lineHeight, opacity, space } from "../tokens";
import type { FieldProps } from "./Field.types";

type Control = {
  accessibilityLabel: string;
  accessibilityHint: string | undefined;
  onFocus: () => void;
  onBlur: () => void;
};

type Props = FieldProps & {
  action?: ReactNode;
  children: (control: Control) => ReactNode;
};

/** Internal: the label, hint, error and input line that every form field shares. */
export function Field({
  label,
  hint,
  error,
  disabled = false,
  plain = false,
  action,
  style,
  children,
}: Props) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const [focused, setFocused] = useState(false);
  const message = error || hint;

  // Android announces it through accessibilityLiveRegion below.
  useEffect(() => {
    if (error && Platform.OS === "ios") {
      AccessibilityInfo.announceForAccessibilityWithOptions(error, { queue: true });
    }
  }, [error]);

  const lineColor = error ? colors.danger : focused ? colors.foreground : colors.muted;
  const lineWidth = 1 + (error ? 1 : 0) + (focused ? 1 : 0);

  return (
    <View style={[styles.field, !plain && styles.spaced, style]}>
      {/* Hidden, because the input itself already says it. */}
      {!plain && (
        <NativeText aria-hidden style={[font("sm"), { color: colors.muted }]}>
          {label}
        </NativeText>
      )}
      <View style={styles.row}>
        <View style={[styles.control, disabled && styles.disabled]}>
          {children({
            accessibilityLabel: label,
            accessibilityHint: message || undefined,
            onFocus: () => setFocused(true),
            onBlur: () => setFocused(false),
          })}
          {!plain && (
            <View style={[styles.line, { height: lineWidth, backgroundColor: lineColor }]} />
          )}
        </View>
        {action}
      </View>
      <NativeText
        accessibilityRole={error ? "alert" : undefined}
        accessibilityLiveRegion={error ? "assertive" : "none"}
        aria-hidden={!message}
        style={[
          font("sm"),
          { color: error ? colors.danger : colors.muted },
          // Always one line high, so an error doesn't move the page.
          !plain && { minHeight: fontSize.sm * lineHeight.body * fontScale },
          plain && !message && styles.noMessage,
        ]}
      >
        {message}
      </NativeText>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexShrink: 1 },
  spaced: { gap: space.xs },
  row: { flexDirection: "row", alignItems: "flex-end", gap: space.md },
  control: { flex: 1, paddingBottom: 1 },
  // Gets thicker downwards, so the text stays where it is.
  line: { position: "absolute", top: "100%", left: 0, right: 0, marginTop: -1 },
  disabled: { opacity: opacity.disabled },
  // An empty text is still one line high.
  noMessage: { height: 0 },
});
