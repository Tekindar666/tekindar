import { render, screen, userEvent } from "@testing-library/react-native";
import { Checkbox } from "./Checkbox/Checkbox";
import { Switch } from "./Switch/Switch";
import { Theme } from "./Theme/Theme";
import { Toggle } from "./Toggle/Toggle";

describe.each([
  { name: "Checkbox", Component: Checkbox, role: "checkbox" as const },
  { name: "Switch", Component: Switch, role: "switch" as const },
])("$name", ({ Component, role }) => {
  test.each([true, false])("onChange gives the opposite of %s", async (on) => {
    const onChange = jest.fn();
    await render(<Component label="Gas stove" on={on} onChange={onChange} />, { wrapper: Theme });
    await userEvent.press(screen.getByRole(role, { name: "Gas stove", checked: on }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(!on);
  });

  test("ignores presses while disabled", async () => {
    const onChange = jest.fn();
    await render(<Component label="Gas stove" on={false} disabled onChange={onChange} />, {
      wrapper: Theme,
    });
    await userEvent.press(screen.getByRole(role, { disabled: true }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

test("Toggle says whether it's on, and onChange gives the opposite", async () => {
  const onChange = jest.fn();
  await render(
    <Toggle on onChange={onChange}>
      fridge only
    </Toggle>,
    { wrapper: Theme },
  );
  await userEvent.press(screen.getByRole("button", { name: "fridge only", selected: true }));
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith(false);
});
