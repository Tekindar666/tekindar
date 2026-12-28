import type { ReactNode } from "react";
import type { Placement } from "../placement.types";

export type ButtonProps = {
  variant?: "default" | "quiet" | "danger";
  onPress: () => void;
  /** What screen readers say, when the text alone is unclear: "Remove eggs" for "remove". */
  label?: string;
  /** Pulses and ignores presses, but keeps focus. */
  loading?: boolean;
  disabled?: boolean;
  children: ReactNode;
  style?: Placement;
};
