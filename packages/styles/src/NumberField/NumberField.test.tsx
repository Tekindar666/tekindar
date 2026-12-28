import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { NumberField } from "./NumberField";

function setup(initial: number | null) {
  const onChange = vi.fn();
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
  render(<Example />);
  return { onChange, input: screen.getByLabelText<HTMLInputElement>("Servings") };
}

test("onChange gives a number, decimals included", async () => {
  const { onChange, input } = setup(null);
  await userEvent.type(input, "1.05");
  expect(onChange).toHaveBeenLastCalledWith(1.05);
  expect(input.value).toBe("1.05");
});

test("onChange gives null when the field is cleared", async () => {
  const { onChange, input } = setup(12);
  await userEvent.clear(input);
  expect(onChange).toHaveBeenLastCalledWith(null);
  expect(input.value).toBe("");
});

test("shows zero", () => {
  expect(setup(0).input.value).toBe("0");
});
