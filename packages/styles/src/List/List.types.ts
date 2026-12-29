import type { ReactNode } from "react";
import type { Placement } from "../placement.types";

export type ListProps = {
  /** ListItems. */
  children: ReactNode;
  /** No lines between the rows. */
  plain?: boolean;
  style?: Placement;
};
