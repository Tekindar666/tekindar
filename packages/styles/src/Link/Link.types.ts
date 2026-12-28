import type { ReactNode } from "react";
import type { Placement } from "../placement.types";
import type { RouterLink } from "../router-link.types";

export type LinkProps = {
  href: string;
  /** The router's link component. Without it, Link loads a new page. */
  link?: RouterLink;
  children: ReactNode;
  style?: Placement;
};
