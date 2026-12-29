import type { ReactNode } from "react";

export type ScreenProps = {
  title: string;
  /** Keeps the title for screen readers only. */
  hideTitle?: boolean;
  children: ReactNode;
};
