import { globSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { themeVariables } from "./variables";

test("defines every variable the CSS uses", () => {
  const defined = new Set(Object.keys(themeVariables("zen")));
  const stylesheets = globSync("src/**/*.module.css");
  const missing = stylesheets.flatMap((file) =>
    [...readFileSync(file, "utf8").matchAll(/var\((--ts-[\w-]+)/g)]
      .map((match) => match[1] ?? "")
      .filter((variable) => !defined.has(variable))
      .map((variable) => `${file}: ${variable}`),
  );
  expect(stylesheets.length).toBeGreaterThan(0);
  expect(missing).toEqual([]);
});
