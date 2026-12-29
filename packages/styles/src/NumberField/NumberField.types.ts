import type { FieldProps } from "../Field/Field.types";

export type NumberFieldProps = FieldProps & {
  /** null when the field is empty. */
  value: number | null;
  /** In Expo, gives NaN for text that isn't a number. Browsers have their own check for that. */
  onChange: (value: number | null) => void;
  placeholder?: string;
};
