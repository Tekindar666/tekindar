import type { ComponentType } from "react";

const modules = import.meta.glob<ComponentType>("../../../../packages/styles/examples/**/*.tsx", {
  eager: true,
  import: "default",
});

/** By name, like "button/variants". */
export const examples = Object.fromEntries(
  Object.entries(modules).map(([path, example]) => [
    path.replace(/^.*\/examples\/|\.tsx$/g, ""),
    example,
  ]),
);
