import { render, screen } from "@testing-library/react-native";
import { ListItem } from "../ListItem/ListItem";
import { Theme } from "../Theme/Theme";
import { List } from "./List";

test("shows its items", async () => {
  await render(
    <List>
      <ListItem title="eggs" />
      <ListItem title="rice" />
    </List>,
    { wrapper: Theme },
  );
  expect(screen.getByText("eggs")).toBeOnTheScreen();
  expect(screen.getByText("rice")).toBeOnTheScreen();
});
