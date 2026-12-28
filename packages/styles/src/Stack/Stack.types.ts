import type { ReactNode } from "react";
import type { Placement } from "../placement.types";
import type { Space } from "../tokens";

export type StackProps = {
  direction?: "column" | "row";
  gap?: Space;
  /** Across the direction. Defaults to "stretch" in a column and "center" in a row. */
  align?: "start" | "center" | "end" | "stretch";
  /** Along the direction. */
  justify?: "start" | "center" | "end" | "between";
  /** Continues on a new line when the row is full. */
  wrap?: boolean;
  children: ReactNode;
  style?: Placement;
};
