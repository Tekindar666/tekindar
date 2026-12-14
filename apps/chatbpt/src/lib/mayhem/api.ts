import "server-only";
import { getCatalog } from "../champions/load";
import { createMayhemBuildSource } from "./source";

let source: ReturnType<typeof createMayhemBuildSource> | undefined;
export const getMayhemBuild: ReturnType<typeof createMayhemBuildSource> = (...args) => {
  source ??= createMayhemBuildSource(getCatalog());
  return source(...args);
};
