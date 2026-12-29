import type { Placement } from "../placement.types";
import type { RouterLink } from "../router-link.types";

export type NavProps = {
  items: readonly { href: string; label: string }[];
  /** The href of the current item, or null when no item matches the page. */
  current: string | null;
  /** What screen readers call it. Defaults to "Main". */
  label?: string;
  /** The router's link component. Without it, links load a new page. */
  link?: RouterLink;
  style?: Placement;
};
