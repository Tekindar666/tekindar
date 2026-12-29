import { useTheme } from "../Theme/Theme";
import { fontSize, size } from "../tokens";

/** Internal: how the text input of TextField and NumberField looks. */
export function useInputLook() {
  const { colors, scheme } = useTheme();
  return {
    keyboardAppearance: scheme,
    // The text cursor, which is blue by default.
    selectionColor: colors.muted,
    // The muted color at 70%, like the web version.
    placeholderTextColor: `${colors.muted}b3`,
    style: {
      minHeight: size.touchNative,
      padding: 0,
      color: colors.foreground,
      fontSize: fontSize.md,
    },
  };
}
