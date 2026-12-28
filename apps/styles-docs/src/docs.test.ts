import { globSync, readFileSync } from "node:fs";
import * as styles from "@tekindar/styles";
import { expect, test } from "vitest";

const pages = globSync("src/content/docs/**/*.mdx").map((file) => readFileSync(file, "utf8"));
const components = Object.entries(styles)
  .filter(([, value]) => typeof value === "function")
  .map(([name]) => name);

test("finds the components", () => {
  expect(components).toContain("Button");
});

test.each(components)("%s has a docs page with a preview", (name) => {
  const title = name === "Theme" ? "Theming" : name;
  const page = pages.find((text) => text.includes(`\ntitle: ${title}\n`));
  expect(page, `Add a page with "title: ${title}" to src/content/docs`).toBeDefined();
  expect(page).toContain("<Preview file=");
});
