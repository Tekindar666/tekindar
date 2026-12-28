import type { Placement } from "../placement.types";

export type SwitchProps = {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
  disabled?: boolean;
  style?: Placement;
};
