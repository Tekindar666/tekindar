type Colors = {
  background: string;
  foreground: string;
  muted: string;
  line: string;
  hover: string;
  danger: string;
};

export type ColorScheme = "light" | "dark";

export const palettes = {
  zen: {
    light: {
      background: "#fafafa",
      foreground: "#292929",
      muted: "#626262",
      line: "#dddddd",
      hover: "#e5e5e5",
      danger: "#a2453c",
    },
    dark: {
      background: "#111111",
      foreground: "#d6d6d6",
      muted: "#969696",
      line: "#333333",
      hover: "#292929",
      danger: "#e0a098",
    },
  },
  still: {
    light: {
      background: "#f7f7f5",
      foreground: "#303431",
      muted: "#606963",
      line: "#dcdfda",
      hover: "#e7eae5",
      danger: "#a2453c",
    },
    dark: {
      background: "#171b18",
      foreground: "#dce1dc",
      muted: "#9aa89d",
      line: "#2f3831",
      hover: "#28302a",
      danger: "#e0a098",
    },
  },
} satisfies Record<string, Record<ColorScheme, Colors>>;

export type Palette = keyof typeof palettes;
export type Mode = ColorScheme | "system";

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 56 };
export type Space = keyof typeof space;

export const fontSize = { sm: 14, md: 16, lg: 18, xl: 20 };
export const fontWeight = { regular: 400, semibold: 600 } as const;
export const lineHeight = { heading: 1.3, body: 1.6 };
export const fontFamily = { body: "system-ui, sans-serif" };

export const radius = { sm: 4, md: 12, full: 999 };

/**
 * touch: smallest height of anything you tap, touchNative on phones. control: checkbox and switch.
 * row: smallest height of a ListItem. dialog and screen: their widest width.
 */
export const size = {
  touch: 40,
  touchNative: 44,
  control: 20,
  row: 52,
  dialog: 360,
  screen: 560,
};

/** backdrop: how dark the page behind a Dialog gets. */
export const opacity = { pressed: 0.72, disabled: 0.5, backdrop: 0.5 };
/** toast: how long one stays. */
export const duration = { fast: 150, slide: 200, toast: 2500 };
