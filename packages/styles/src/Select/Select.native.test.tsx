import { render, screen, userEvent } from "@testing-library/react-native";
import { ActionSheetIOS, Platform } from "react-native";
import { Theme } from "../Theme/Theme";
import { Select } from "./Select";

const options = [
  { value: "fridge", label: "Fridge" },
  { value: "shelf", label: "Shelf" },
] as const;

afterEach(() => jest.restoreAllMocks());

test.each([
  { button: "Shelf", index: 1, calls: [["shelf"]] },
  { button: "the current option", index: 0, calls: [] },
  { button: "Cancel", index: 2, calls: [] },
])("on iOS, picks from an action sheet: $button", async ({ index, calls }) => {
  const show = jest
    .spyOn(ActionSheetIOS, "showActionSheetWithOptions")
    .mockImplementation((_options, callback) => callback(index));
  const onChange = jest.fn();
  await render(<Select label="Place" value="fridge" onChange={onChange} options={options} />, {
    wrapper: Theme,
  });
  await userEvent.press(screen.getByRole("combobox", { name: "Place" }));
  expect(show.mock.calls[0]?.[0]).toMatchObject({
    title: "Place",
    options: ["Fridge", "Shelf", "Cancel"],
    cancelButtonIndex: 2,
  });
  expect(onChange.mock.calls).toEqual(calls);
});

test("cancelLabel replaces Cancel in the action sheet", async () => {
  const show = jest
    .spyOn(ActionSheetIOS, "showActionSheetWithOptions")
    .mockImplementation(() => {});
  await render(
    <Select label="Place" value={null} cancelLabel="取消" onChange={() => {}} options={options} />,
    { wrapper: Theme },
  );
  await userEvent.press(screen.getByRole("combobox", { name: "Place" }));
  expect(show.mock.calls[0]?.[0].options).toEqual(["Fridge", "Shelf", "取消"]);
});

test("on Android, picks from a list", async () => {
  jest.replaceProperty(Platform, "OS", "android");
  const onChange = jest.fn();
  await render(<Select label="Place" value="fridge" onChange={onChange} options={options} />, {
    wrapper: Theme,
  });
  await userEvent.press(screen.getByRole("combobox", { name: "Place" }));
  expect(screen.getByRole("button", { selected: true })).toHaveTextContent("Fridge");
  await userEvent.press(screen.getByRole("button", { name: "Shelf" }));
  expect(onChange.mock.calls).toEqual([["shelf"]]);
  expect(screen.queryByRole("button", { name: "Shelf" })).toBeNull();
});

test("null shows the placeholder", async () => {
  await render(
    <Select
      label="Place"
      value={null}
      placeholder="Pick a place"
      onChange={() => {}}
      options={options}
    />,
    { wrapper: Theme },
  );
  expect(screen.getByLabelText("Place")).toHaveTextContent("Pick a place");
  expect(screen.getByLabelText("Place")).toHaveAccessibilityValue({ text: "Pick a place" });
});

test("ties the error to the field", async () => {
  await render(
    <Select label="Place" value={null} error="Pick one" onChange={() => {}} options={options} />,
    { wrapper: Theme },
  );
  expect(screen.getByLabelText("Place")).toHaveProp("accessibilityHint", "Pick one");
});

test("doesn't open while disabled", async () => {
  const show = jest.spyOn(ActionSheetIOS, "showActionSheetWithOptions");
  await render(
    <Select label="Place" value="fridge" disabled onChange={() => {}} options={options} />,
    { wrapper: Theme },
  );
  await userEvent.press(screen.getByLabelText("Place"));
  expect(show).not.toHaveBeenCalled();
});
