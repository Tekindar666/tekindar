import type { ReactNode } from "react";
import type { RouterLink } from "../router-link.types";

type GoesSomewhere = {
  href?: string;
  /** The router's link component. Without it, the row loads a new page. */
  link?: RouterLink;
  onPress?: undefined;
};

type DoesSomething = {
  onPress: () => void;
  href?: undefined;
  link?: undefined;
};

export type ListItemProps = {
  title: string;
  /** A quieter second line. */
  detail?: string;
  /** At the end of the row, like a Tag or a Button. */
  children?: ReactNode;
} & (GoesSomewhere | DoesSomething);
