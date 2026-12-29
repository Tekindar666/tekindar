import { render, screen, userEvent } from "@testing-library/react-native";
import { Theme } from "../Theme/Theme";
import { Choice } from "./Choice";

const options = [
  { value: "en", label: "English" },
  { value: "zh", label: "中文" },
] as const;

test("onChange gives the value, and only when it changes", async () => {
  const onChange = jest.fn();
  await render(<Choice label="Language" value="en" onChange={onChange} options={options} />, {
    wrapper: Theme,
  });
  expect(screen.getByText("Language")).toBeOnTheScreen();
  await userEvent.press(screen.getByRole("radio", { name: "English", checked: true }));
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.press(screen.getByRole("radio", { name: "中文", checked: false }));
  expect(onChange.mock.calls).toEqual([["zh"]]);
});
