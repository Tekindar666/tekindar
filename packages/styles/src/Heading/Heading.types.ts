import type { ReactNode } from "react";
import type { Placement } from "../placement.types";

export type HeadingProps = {
  level?: 1 | 2 | 3;
  children: ReactNode;
  style?: Placement;
};
