import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Button } from "./Button";

test("calls onPress on click and from the keyboard", async () => {
  const onPress = vi.fn();
  render(<Button onPress={onPress}>Save</Button>);
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await userEvent.keyboard("{Enter}");
  expect(onPress).toHaveBeenCalledTimes(2);
});

test("ignores presses while disabled", async () => {
  const onPress = vi.fn();
  render(
    <Button disabled onPress={onPress}>
      Save
    </Button>,
  );
  await userEvent.click(screen.getByRole("button"));
  expect(onPress).not.toHaveBeenCalled();
});

test("ignores presses while loading, and keeps focus", async () => {
  const onPress = vi.fn();
  const { rerender } = render(<Button onPress={onPress}>Save</Button>);
  const button = screen.getByRole("button");
  button.focus();
  rerender(
    <Button loading onPress={onPress}>
      Save
    </Button>,
  );
  await userEvent.keyboard("{Enter}");
  await userEvent.click(button);
  expect(onPress).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(button);
  expect(button.getAttribute("aria-busy")).toBe("true");
});

test("label replaces the text for screen readers", () => {
  render(
    <Button label="Remove eggs" onPress={() => {}}>
      remove
    </Button>,
  );
  expect(screen.getByRole("button", { name: "Remove eggs" }).textContent).toBe("remove");
});
