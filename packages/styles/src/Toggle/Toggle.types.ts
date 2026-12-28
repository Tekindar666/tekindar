import type { ReactNode } from "react";
import type { Placement } from "../placement.types";

export type ToggleProps = {
  on: boolean;
  onChange: (on: boolean) => void;
  children: ReactNode;
  style?: Placement;
};
