import type { NavProps } from "./Nav.types";

export function Nav(_props: NavProps): never {
  throw new Error("Nav is web only. In Expo, use the app's own tabs.");
}
