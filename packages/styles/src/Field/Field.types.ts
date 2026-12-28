import type { Placement } from "../placement.types";

export type FieldProps = {
  label: string;
  /** Help below the field. An error takes its place. */
  hint?: string;
  error?: string;
  disabled?: boolean;
  style?: Placement;
};
