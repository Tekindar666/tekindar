import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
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

const lineColor = () =>
  StyleSheet.flatten(screen.getByText("eggs").parent?.parent?.props.style).borderTopColor;

test("has no lines when plain", async () => {
  const { rerender } = await render(
    <List>
      <ListItem title="eggs" />
    </List>,
    { wrapper: Theme },
  );
  expect(lineColor()).not.toBe("transparent");
  await rerender(
    <List plain>
      <ListItem title="eggs" />
    </List>,
  );
  expect(lineColor()).toBe("transparent");
});
