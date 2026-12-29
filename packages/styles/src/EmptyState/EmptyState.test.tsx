import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Button } from "../Button/Button";
import { EmptyState } from "./EmptyState";

test("shows the title, hint and action", () => {
  render(
    <EmptyState
      title="Nothing here yet"
      hint="Add what you have at home."
      action={<Button onPress={() => {}}>Add</Button>}
    />,
  );
  expect(screen.getByText("Nothing here yet")).toBeDefined();
  expect(screen.getByText("Add what you have at home.")).toBeDefined();
  expect(screen.getByRole("button", { name: "Add" })).toBeDefined();
});
