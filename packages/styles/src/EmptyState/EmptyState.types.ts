import type { ReactNode } from "react";
import type { Placement } from "../placement.types";

export type EmptyStateProps = {
  title: string;
  /** What to do about it. */
  hint?: string;
  /** Usually a Button. */
  action?: ReactNode;
  style?: Placement;
};
