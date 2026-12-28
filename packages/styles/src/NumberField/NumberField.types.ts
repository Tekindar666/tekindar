import type { FieldProps } from "../Field/Field.types";

export type NumberFieldProps = FieldProps & {
  /** null when the field is empty. */
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
};
