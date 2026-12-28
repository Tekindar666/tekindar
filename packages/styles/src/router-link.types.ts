import type { ComponentType, ReactNode } from "react";

/** The router's link component, such as `next/link`. It must pass unknown props on to its anchor. */
export type RouterLink = ComponentType<{ href: string; children: ReactNode }>;
