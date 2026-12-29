import type { ComponentType, ReactNode } from "react";

/**
 * The router's link component, such as `next/link` or expo-router's `Link`. It must pass unknown
 * props on to its anchor or text. `never` lets in routers that only take the routes they know.
 */
export type RouterLink = ComponentType<{ href: never; children: ReactNode }>;
