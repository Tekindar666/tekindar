import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { ListItem } from "../ListItem/ListItem";
import { List } from "./List";

test("is a list of its items", () => {
  render(
    <List>
      <ListItem title="eggs" />
      <ListItem title="rice" />
    </List>,
  );
  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  expect(items.map((item) => item.textContent)).toEqual(["eggs", "rice"]);
});
