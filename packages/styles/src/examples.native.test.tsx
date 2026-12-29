import { globSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react-native";
import * as styles from "./index";

jest.mock("@tekindar/styles", () => jest.requireActual("./index"), { virtual: true });

test.each(globSync("examples/**/*.tsx").filter((file) => !file.endsWith(".web.tsx")))(
  "%s renders",
  async (file) => {
    const { default: Example } = jest.requireActual(resolve(file));
    await render(<Example />, { wrapper: styles.Theme });
    expect(screen.toJSON()).not.toBeNull();
  },
);

test("Nav says what to use instead", () => {
  expect(() => styles.Nav({ items: [], current: null })).toThrow("tabs");
});
