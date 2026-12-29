import { render, screen } from "@testing-library/react-native";
import { Button } from "../Button/Button";
import { Theme } from "../Theme/Theme";
import { EmptyState } from "./EmptyState";

test("shows the title, hint and action", async () => {
  await render(
    <EmptyState
      title="Nothing here yet"
      hint="Add what you have at home."
      action={<Button onPress={() => {}}>Add</Button>}
    />,
    { wrapper: Theme },
  );
  expect(screen.getByText("Nothing here yet")).toBeOnTheScreen();
  expect(screen.getByText("Add what you have at home.")).toBeOnTheScreen();
  expect(screen.getByRole("button", { name: "Add" })).toBeOnTheScreen();
});
