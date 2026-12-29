import type { Placement } from "../placement.types";

export type MenuProps = {
  /** The text of the button. */
  label: string;
  items: readonly { label: string; onPress: () => void; danger?: boolean }[];
  /** The last button of the list on iOS. Defaults to "Cancel". */
  cancelLabel?: string;
  style?: Placement;
};
