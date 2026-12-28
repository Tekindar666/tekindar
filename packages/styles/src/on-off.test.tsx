import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { Checkbox } from "./Checkbox/Checkbox";
import { Switch } from "./Switch/Switch";
import { Toggle } from "./Toggle/Toggle";

describe.each([
  { name: "Checkbox", Component: Checkbox, role: "checkbox" },
  { name: "Switch", Component: Switch, role: "switch" },
])("$name", ({ Component, role }) => {
  test.each([true, false])("onChange gives the opposite of %s", async (on) => {
    const onChange = vi.fn();
    render(<Component label="Gas stove" on={on} onChange={onChange} />);
    const input = screen.getByRole<HTMLInputElement>(role, { name: "Gas stove" });
    expect(input.checked).toBe(on);
    await userEvent.click(screen.getByText("Gas stove"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(!on);
  });

  test("ignores clicks while disabled", async () => {
    const onChange = vi.fn();
    render(<Component label="Gas stove" on={false} disabled onChange={onChange} />);
    await userEvent.click(screen.getByText("Gas stove"));
    expect(onChange).not.toHaveBeenCalled();
  });
});

test("Toggle says whether it's on, and onChange gives the opposite", async () => {
  const onChange = vi.fn();
  render(
    <Toggle on onChange={onChange}>
      fridge only
    </Toggle>,
  );
  await userEvent.click(screen.getByRole("button", { name: "fridge only", pressed: true }));
  expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
});
