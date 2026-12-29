import { createContext, useContext, useMemo } from "react";
import { useColorScheme, View } from "react-native";
import { Toasts } from "../toast/toast";
import { palettes, type ColorScheme, type Palette } from "../tokens";
import type { ThemeProps } from "./Theme.types";

type ThemeValue = {
  scheme: ColorScheme;
  colors: (typeof palettes)[Palette][ColorScheme];
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function Theme({ palette = "zen", mode = "system", children }: ThemeProps) {
  const device = useColorScheme() === "dark" ? "dark" : "light";
  const scheme = mode === "system" ? device : mode;
  const theme = useMemo(() => ({ scheme, colors: palettes[palette][scheme] }), [palette, scheme]);
  const isOutermost = useContext(ThemeContext) === null;

  return (
    <ThemeContext value={theme}>
      <View style={[{ backgroundColor: theme.colors.background }, isOutermost && { flex: 1 }]}>
        {children}
        {isOutermost && <Toasts colors={theme.colors} />}
      </View>
    </ThemeContext>
  );
}

/** Internal: the colors of the closest Theme. */
export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("Put a Theme around the app to use @tekindar/styles");
  return theme;
}
