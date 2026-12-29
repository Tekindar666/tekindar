import type { ReactNode, Ref } from "react";
import type { FieldProps } from "../Field/Field.types";

export type TextFieldRef = { focus: () => void };

export type TextFieldProps = FieldProps & {
  value: string;
  onChange: (value: string) => void;
  /** Enter was pressed. Not called with `multiline`, where Enter adds a line. */
  onSubmit?: () => void;
  placeholder?: string;
  multiline?: boolean;
  /** With `multiline`: how many lines high it starts. Defaults to 3, and then stops growing at 12. */
  rows?: number;
  size?: "md" | "lg";
  /** Keeps the text as typed: no automatic capitals or corrections. For names, tags and searches. */
  verbatim?: boolean;
  /** Shown beside the input, usually a Button. */
  action?: ReactNode;
  ref?: Ref<TextFieldRef>;
};
