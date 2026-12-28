import type { ComponentType } from "react";

export const examples = import.meta.glob<ComponentType>("../examples/**/*.tsx", {
  eager: true,
  import: "default",
});
