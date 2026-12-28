import type { ReactNode } from "react";
import type { FieldProps } from "../Field/Field.types";

export type TextFieldProps = FieldProps & {
  value: string;
  onChange: (value: string) => void;
  /** Enter was pressed. Not called with `multiline`, where Enter adds a line. */
  onSubmit?: () => void;
  placeholder?: string;
  multiline?: boolean;
  /** Shown beside the input, usually a Button. */
  action?: ReactNode;
};
