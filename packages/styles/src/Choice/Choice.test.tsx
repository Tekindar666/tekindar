import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Choice } from "./Choice";

const options = [
  { value: "en", label: "English" },
  { value: "zh", label: "中文" },
] as const;

test("is a named radio group with the value picked", () => {
  render(<Choice label="Language" value="zh" onChange={() => {}} options={options} />);
  expect(screen.getByRole("radiogroup", { name: "Language" })).toBeDefined();
  expect(screen.getByRole("radio", { checked: true })).toBe(screen.getByLabelText("中文"));
});

test("null picks nothing", () => {
  render(<Choice label="Language" value={null} onChange={() => {}} options={options} />);
  expect(screen.queryByRole("radio", { checked: true })).toBeNull();
});

test("onChange gives the value, not the label", async () => {
  const onChange = vi.fn();
  render(<Choice label="Language" value="en" onChange={onChange} options={options} />);
  await userEvent.click(screen.getByText("English"));
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.click(screen.getByText("中文"));
  expect(onChange).toHaveBeenCalledExactlyOnceWith("zh");
});

test("two with the same options don't affect each other", () => {
  render(
    <>
      <Choice label="App" value="en" onChange={() => {}} options={options} />
      <Choice label="Recipes" value="zh" onChange={() => {}} options={options} />
    </>,
  );
  expect(screen.getAllByRole("radio", { checked: true })).toHaveLength(2);
});
