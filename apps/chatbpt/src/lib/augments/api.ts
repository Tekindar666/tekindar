import "server-only";
import { getCatalog } from "../champions/load";
import { createAugmentSource } from "./source";

let source: ReturnType<typeof createAugmentSource> | undefined;
export const getAugments: ReturnType<typeof createAugmentSource> = (...args) => {
  source ??= createAugmentSource(getCatalog());
  return source(...args);
};
