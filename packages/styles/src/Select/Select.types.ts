import type { FieldProps } from "../Field/Field.types";

export type SelectProps<Value extends string> = FieldProps & {
  /** null when nothing is picked yet. */
  value: Value | null;
  onChange: (value: Value) => void;
  options: readonly { value: Value; label: string }[];
  /** Shown while value is null. */
  placeholder?: string;
  /** The last button of the list on iOS. Defaults to "Cancel". */
  cancelLabel?: string;
};
