import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import * as styles from "./index";

const components = Object.entries(styles)
  .filter(([, value]) => typeof value === "function")
  .map(([name]) => name);

test.each(components)("%s has an Expo version", (name) => {
  expect(existsSync(`src/${name}/${name}.native.tsx`)).toBe(true);
});
