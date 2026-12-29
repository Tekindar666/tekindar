import type { ReactNode } from "react";

export type DialogProps = {
  title: string;
  /** Text, like in Text. */
  children?: ReactNode;
  /** The text of the button that calls onConfirm. */
  confirm: string;
  /** Defaults to "Cancel". */
  cancelLabel?: string;
  /** For things like deleting. */
  danger?: boolean;
  onConfirm: () => void;
  /** Also runs on Esc, and on the back button on Android. */
  onCancel: () => void;
};
