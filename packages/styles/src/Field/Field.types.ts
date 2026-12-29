import type { Placement } from "../placement.types";

export type FieldProps = {
  label: string;
  /** Help below the field. An error takes its place. */
  hint?: string;
  error?: string;
  disabled?: boolean;
  /** Only the input: the label is for screen readers, there is no line, and no room is kept for a message. */
  plain?: boolean;
  style?: Placement;
};
