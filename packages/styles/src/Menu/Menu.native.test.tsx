import { render, screen, userEvent } from "@testing-library/react-native";
import { ActionSheetIOS, Platform } from "react-native";
import { Theme } from "../Theme/Theme";
import { Menu } from "./Menu";

const rename = jest.fn();
const remove = jest.fn();
const menu = (
  <Menu
    label="more"
    cancelLabel="取消"
    items={[
      { label: "Rename", onPress: rename },
      { label: "Remove", onPress: remove, danger: true },
    ]}
  />
);

afterEach(() => jest.restoreAllMocks());

test.each([
  { button: "Remove", index: 1, removed: 1 },
  { button: "cancel", index: 2, removed: 0 },
])("on iOS, opens an action sheet: $button", async ({ index, removed }) => {
  const show = jest
    .spyOn(ActionSheetIOS, "showActionSheetWithOptions")
    .mockImplementation((_options, callback) => callback(index));
  await render(menu, { wrapper: Theme });
  await userEvent.press(screen.getByRole("button", { name: "more" }));
  expect(show.mock.calls[0]?.[0]).toMatchObject({
    options: ["Rename", "Remove", "取消"],
    cancelButtonIndex: 2,
    destructiveButtonIndex: [1],
  });
  expect(remove).toHaveBeenCalledTimes(removed);
  expect(rename).not.toHaveBeenCalled();
});

test("on Android, opens a list", async () => {
  jest.replaceProperty(Platform, "OS", "android");
  await render(menu, { wrapper: Theme });
  await userEvent.press(screen.getByRole("button", { name: "more" }));
  await userEvent.press(screen.getByRole("button", { name: "Rename" }));
  expect(rename.mock.calls).toEqual([[]]);
  expect(screen.queryByRole("button", { name: "Rename" })).toBeNull();
});
