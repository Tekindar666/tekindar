import type { ReactNode } from "react";
import type { Placement } from "../placement.types";

export type TextProps = {
  size?: "sm" | "md";
  muted?: boolean;
  children: ReactNode;
  style?: Placement;
};
