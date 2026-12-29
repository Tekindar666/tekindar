import { render, screen, userEvent } from "@testing-library/react-native";
import { useState } from "react";
import { AccessibilityInfo } from "react-native";
import { Theme } from "../Theme/Theme";
import { TextField } from "./TextField";

test("onChange gives the text", async () => {
  const onChange = jest.fn();
  function Example() {
    const [value, setValue] = useState("");
    return (
      <TextField
        label="Name"
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
    );
  }
  await render(<Example />, { wrapper: Theme });
  await userEvent.type(screen.getByLabelText("Name"), "tofu");
  expect(onChange).toHaveBeenLastCalledWith("tofu");
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("tofu");
});

test("ties the hint to the field, and an error takes its place", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions");
  const field = { label: "Name", hint: "One word", value: "", onChange: () => {} };
  await render(<TextField {...field} />, { wrapper: Theme });
  expect(screen.getByLabelText("Name")).toHaveProp("accessibilityHint", "One word");
  expect(announce).not.toHaveBeenCalled();

  await screen.rerender(<TextField {...field} error="Type a name" />);
  expect(screen.getByLabelText("Name")).toHaveProp("accessibilityHint", "Type a name");
  expect(screen.getByRole("alert")).toHaveTextContent("Type a name");
  expect(screen.queryByText("One word")).toBeNull();
  expect(announce).toHaveBeenCalledWith("Type a name", { queue: true });
});

test("the keyboard's return key submits", async () => {
  const onSubmit = jest.fn();
  await render(<TextField label="Name" value="tofu" onChange={() => {}} onSubmit={onSubmit} />, {
    wrapper: Theme,
  });
  await userEvent.type(screen.getByLabelText("Name"), "", { submitEditing: true });
  expect(onSubmit).toHaveBeenCalledTimes(1);
  expect(onSubmit).toHaveBeenCalledWith();
});

test("return adds a line when multiline", async () => {
  const onSubmit = jest.fn();
  await render(
    <TextField label="Notes" multiline value="a" onChange={() => {}} onSubmit={onSubmit} />,
    { wrapper: Theme },
  );
  await userEvent.type(screen.getByLabelText("Notes"), "", { submitEditing: true });
  expect(onSubmit).not.toHaveBeenCalled();
});

test("can't be typed in while disabled", async () => {
  const onChange = jest.fn();
  await render(<TextField label="Name" disabled value="" onChange={onChange} />, {
    wrapper: Theme,
  });
  await userEvent.type(screen.getByLabelText("Name"), "tofu");
  expect(onChange).not.toHaveBeenCalled();
});
