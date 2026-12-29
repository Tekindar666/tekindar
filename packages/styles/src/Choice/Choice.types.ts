import type { SelectProps } from "../Select/Select.types";

export type ChoiceProps<Value extends string> = Pick<
  SelectProps<Value>,
  "label" | "value" | "onChange" | "options" | "style"
>;
