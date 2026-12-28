import type { ReactNode } from "react";
import type { Mode, Palette } from "../tokens";

export type ThemeProps = {
  palette?: Palette;
  mode?: Mode;
  children: ReactNode;
};
