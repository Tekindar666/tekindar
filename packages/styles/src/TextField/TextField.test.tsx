import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { TextField } from "./TextField";

function describedBy(element: HTMLElement) {
  const id = element.getAttribute("aria-describedby");
  return id ? document.getElementById(id)?.textContent : null;
}

test("onChange gives the text", async () => {
  const onChange = vi.fn();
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
  render(<Example />);
  await userEvent.type(screen.getByLabelText("Name"), "tofu");
  expect(onChange).toHaveBeenLastCalledWith("tofu");
});

test("ties the hint to the field, and an error takes its place", () => {
  const field = { label: "Name", hint: "One word", value: "", onChange: () => {} };
  const { rerender } = render(<TextField {...field} />);
  const input = screen.getByLabelText("Name");
  expect(describedBy(input)).toBe("One word");
  expect(input.getAttribute("aria-invalid")).toBeNull();

  rerender(<TextField {...field} error="Type a name" />);
  expect(describedBy(input)).toBe("Type a name");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByRole("alert").textContent).toBe("Type a name");
});

test("Enter submits the field without submitting a form around it", () => {
  const onSubmit = vi.fn();
  render(<TextField label="Name" value="tofu" onChange={() => {}} onSubmit={onSubmit} />);
  const input = screen.getByLabelText("Name");
  const enter = createEvent.keyDown(input, { key: "Enter" });
  fireEvent(input, enter);
  expect(onSubmit).toHaveBeenCalledOnce();
  expect(enter.defaultPrevented).toBe(true);
});

test.each([{ isComposing: true }, { keyCode: 229 }])(
  "Enter that picks a word in an input method doesn't submit: %o",
  (init) => {
    const onSubmit = vi.fn();
    render(<TextField label="Name" value="とうふ" onChange={() => {}} onSubmit={onSubmit} />);
    fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Enter", ...init });
    expect(onSubmit).not.toHaveBeenCalled();
  },
);

test("Enter adds a line when multiline", async () => {
  const onChange = vi.fn();
  const onSubmit = vi.fn();
  render(<TextField label="Notes" multiline value="a" onChange={onChange} onSubmit={onSubmit} />);
  await userEvent.type(screen.getByLabelText("Notes"), "{Enter}");
  expect(onChange).toHaveBeenCalledWith("a\n");
  expect(onSubmit).not.toHaveBeenCalled();
});

test("can't be typed in while disabled", async () => {
  const onChange = vi.fn();
  render(<TextField label="Name" disabled value="" onChange={onChange} />);
  await userEvent.type(screen.getByLabelText("Name"), "tofu");
  expect(onChange).not.toHaveBeenCalled();
});
