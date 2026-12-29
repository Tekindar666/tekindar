import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Screen } from "./Screen";

test.each([false, true])("the title is the page's heading, hideTitle: %s", (hideTitle) => {
  render(
    <Screen title="Pantry" hideTitle={hideTitle}>
      eggs
    </Screen>,
  );
  expect(screen.getByRole("heading", { level: 1, name: "Pantry" })).toBeDefined();
});
