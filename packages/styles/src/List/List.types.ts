import type { ReactNode } from "react";
import type { Placement } from "../placement.types";

export type ListProps = {
  /** ListItems. */
  children: ReactNode;
  style?: Placement;
};
