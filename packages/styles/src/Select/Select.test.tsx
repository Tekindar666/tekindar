import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Select } from "./Select";

const options = [
  { value: "fridge", label: "Fridge" },
  { value: "shelf", label: "Shelf" },
] as const;

test("onChange gives the value, not the label", async () => {
  const onChange = vi.fn();
  render(<Select label="Place" value="fridge" onChange={onChange} options={options} />);
  await userEvent.selectOptions(screen.getByLabelText("Place"), "Shelf");
  expect(onChange).toHaveBeenCalledWith("shelf");
});

test("null shows the placeholder instead of the first option", () => {
  render(
    <Select
      label="Place"
      value={null}
      placeholder="Pick a place"
      onChange={() => {}}
      options={options}
    />,
  );
  const select = screen.getByLabelText<HTMLSelectElement>("Place");
  expect(select.selectedOptions[0]?.textContent).toBe("Pick a place");
});

test("ties the error to the field", () => {
  render(
    <Select label="Place" value={null} error="Pick one" onChange={() => {}} options={options} />,
  );
  const select = screen.getByLabelText("Place");
  const message = document.getElementById(select.getAttribute("aria-describedby") ?? "");
  expect(message?.textContent).toBe("Pick one");
  expect(select.getAttribute("aria-invalid")).toBe("true");
});

test("plain hides the label but not from screen readers", () => {
  render(<Select label="Place" plain value="fridge" onChange={() => {}} options={options} />);
  expect(screen.getByRole("combobox", { name: "Place" })).toBeDefined();
  expect(screen.queryByText("Place")).toBeNull();
});
