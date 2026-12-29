import { render, screen, userEvent } from "@testing-library/react-native";
import { createRef, useState } from "react";
import { AccessibilityInfo, Dimensions } from "react-native";
import { Theme } from "../Theme/Theme";
import { fontSize, lineHeight, palettes } from "../tokens";
import { TextField } from "./TextField";
import type { TextFieldRef } from "./TextField.types";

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

test("plain hides the label but not from screen readers, and still shows an error", async () => {
  const field = { label: "Name", plain: true, value: "", onChange: () => {} };
  await render(<TextField {...field} />, { wrapper: Theme });
  expect(screen.getByLabelText("Name")).toBeOnTheScreen();
  expect(screen.queryByText("Name", { includeHiddenElements: true })).toBeNull();

  await screen.rerender(<TextField {...field} error="Type a name" />);
  expect(screen.getByRole("alert")).toHaveTextContent("Type a name");
});

test("verbatim turns off capitals and corrections", async () => {
  const field = { label: "Tag", value: "", onChange: () => {} };
  await render(<TextField {...field} />, { wrapper: Theme });
  expect(screen.getByLabelText("Tag")).not.toHaveProp("autoCapitalize");
  expect(screen.getByLabelText("Tag")).not.toHaveProp("autoCorrect");

  await screen.rerender(<TextField {...field} verbatim />);
  expect(screen.getByLabelText("Tag")).toHaveProp("autoCapitalize", "none");
  expect(screen.getByLabelText("Tag")).toHaveProp("autoCorrect", false);
});

test("the text cursor has the theme's color", async () => {
  await render(
    <Theme palette="still" mode="dark">
      <TextField label="Name" value="" onChange={() => {}} />
    </Theme>,
  );
  expect(screen.getByLabelText("Name")).toHaveProp("selectionColor", palettes.still.dark.muted);
});

test("rows sets the height of a multiline field, for its size", async () => {
  await render(
    <TextField label="Steps" multiline rows={8} size="lg" value="" onChange={() => {}} />,
    { wrapper: Theme },
  );
  const { fontScale } = Dimensions.get("window");
  expect(screen.getByLabelText("Steps")).toHaveStyle({
    fontSize: fontSize.xl,
    minHeight: 8 * fontSize.xl * lineHeight.body * fontScale,
  });
});

test("ref only focuses", async () => {
  const ref = createRef<TextFieldRef>();
  await render(<TextField label="Name" ref={ref} value="" onChange={() => {}} />, {
    wrapper: Theme,
  });
  expect(Object.keys(ref.current ?? {})).toEqual(["focus"]);
  expect(() => ref.current?.focus()).not.toThrow();
});
