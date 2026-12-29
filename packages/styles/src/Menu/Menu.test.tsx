import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { Menu } from "./Menu";

const rename = vi.fn();
const remove = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  render(
    <Menu
      label="more"
      items={[
        { label: "Rename", onPress: rename },
        { label: "Share", onPress: () => {} },
        { label: "Remove", onPress: remove, danger: true },
      ]}
    />,
  );
});

const button = () => screen.getByRole("button", { name: "more" });
const openList = () => screen.queryByRole("menu", { name: "more" });
const focused = () => document.activeElement?.textContent;

test("the button opens a menu in the browser's popover", async () => {
  expect(openList()).toBeNull();
  await userEvent.click(button());
  expect(openList()?.getAttribute("popover")).toBe("auto");
  expect(focused()).toBe("Rename");
});

test("the arrow keys open it and go through the items", async () => {
  button().focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(focused()).toBe("Rename");

  for (const [key, item] of [
    ["ArrowDown", "Share"],
    ["ArrowDown", "Remove"],
    ["ArrowDown", "Rename"],
    ["ArrowUp", "Remove"],
    ["Home", "Rename"],
    ["End", "Remove"],
  ]) {
    await userEvent.keyboard(`{${key}}`);
    expect(focused()).toBe(item);
  }
});

test("picking an item closes it, then runs its onPress", async () => {
  remove.mockImplementation(() => expect(openList()).toBeNull());
  await userEvent.click(button());
  await userEvent.click(screen.getByRole("menuitem", { name: "Remove" }));
  expect(remove).toHaveBeenCalledExactlyOnceWith();
  expect(rename).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(button());
});

test("Tab closes it and goes on after the button", async () => {
  await userEvent.click(button());
  await userEvent.keyboard("{Tab}");
  expect(openList()).toBeNull();
  expect(document.activeElement).toBe(document.body);
});
