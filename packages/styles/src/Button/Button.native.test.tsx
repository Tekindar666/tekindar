import { render, screen, userEvent } from "@testing-library/react-native";
import { Theme } from "../Theme/Theme";
import { Button } from "./Button";

test("calls onPress without the event", async () => {
  const onPress = jest.fn();
  await render(<Button onPress={onPress}>Save</Button>, { wrapper: Theme });
  await userEvent.press(screen.getByRole("button", { name: "Save" }));
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(onPress).toHaveBeenCalledWith();
});

test.each(["disabled", "loading"])("ignores presses while %s", async (state) => {
  const onPress = jest.fn();
  await render(
    <Button {...{ [state]: true }} onPress={onPress}>
      Save
    </Button>,
    { wrapper: Theme },
  );
  const button = screen.getByRole("button", { name: "Save" });
  await userEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
  expect(button).toBeDisabled();
  expect(screen.queryByRole("button", { busy: true }) !== null).toBe(state === "loading");
});

test("label replaces the text for screen readers", async () => {
  await render(
    <Button label="Remove eggs" onPress={() => {}}>
      remove
    </Button>,
    { wrapper: Theme },
  );
  expect(screen.getByRole("button", { name: "Remove eggs" })).toHaveTextContent("remove");
});
