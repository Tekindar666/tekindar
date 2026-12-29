import { render, screen, userEvent } from "@testing-library/react-native";
import { useState } from "react";
import { Theme } from "../Theme/Theme";
import { NumberField } from "./NumberField";

async function setup(initial: number | null) {
  const onChange = jest.fn();
  function Example() {
    const [value, setValue] = useState(initial);
    return (
      <NumberField
        label="Servings"
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
    );
  }
  await render(<Example />, { wrapper: Theme });
  return { onChange, input: screen.getByLabelText("Servings") };
}

test("onChange gives a number, decimals included", async () => {
  const { onChange, input } = await setup(null);
  await userEvent.type(input, "1.05");
  expect(onChange.mock.calls).toEqual([[1], [1], [1], [1.05]]);
  expect(input).toHaveDisplayValue("1.05");
});

test("a comma works as the decimal separator", async () => {
  const { onChange, input } = await setup(null);
  await userEvent.type(input, "1,5");
  expect(onChange.mock.calls).toEqual([[1], [1], [1.5]]);
  expect(input).toHaveDisplayValue("1,5");
});

test("onChange gives NaN while the text isn't a number, and keeps the text", async () => {
  const { onChange, input } = await setup(null);
  await userEvent.type(input, "-2");
  expect(onChange.mock.calls).toEqual([[NaN], [-2]]);
  await userEvent.type(input, ".5.");
  expect(onChange).toHaveBeenLastCalledWith(NaN);
  expect(input).toHaveDisplayValue("-2.5.");
});

test("opens the number pad", async () => {
  const { input } = await setup(null);
  // On iOS, this is the pad with a decimal separator.
  expect(input).toHaveProp("keyboardType", "numeric");
});

test("onChange gives null when the field is cleared", async () => {
  const { onChange, input } = await setup(12);
  await userEvent.clear(input);
  expect(onChange).toHaveBeenLastCalledWith(null);
  expect(input).toHaveDisplayValue("");
});

test("shows zero", async () => {
  const { input } = await setup(0);
  expect(input).toHaveDisplayValue("0");
});

test("follows a value set from outside", async () => {
  const field = { label: "Servings", onChange: () => {} };
  await render(<NumberField {...field} value={2} />, { wrapper: Theme });
  await screen.rerender(<NumberField {...field} value={3} />);
  expect(screen.getByLabelText("Servings")).toHaveDisplayValue("3");
  await screen.rerender(<NumberField {...field} value={null} />);
  expect(screen.getByLabelText("Servings")).toHaveDisplayValue("");
});
