import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { expect, test, vi } from "vitest";
import { Button } from "../Button/Button";
import { ListItem } from "./ListItem";

function RouterLink({ children, ...props }: ComponentProps<"a">) {
  return (
    <a data-router {...props}>
      {children}
    </a>
  );
}

test("a plain row has nothing to press", () => {
  render(<ListItem title="eggs" detail="6 left" />);
  expect(screen.getByText("6 left")).toBeDefined();
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByRole("link")).toBeNull();
});

test("goes to its href with the router's link component", () => {
  render(<ListItem title="Miso soup" href="/recipe/1" link={RouterLink} />);
  const link = screen.getByRole("link", { name: "Miso soup" });
  expect(link.getAttribute("href")).toBe("/recipe/1");
  expect(link.hasAttribute("data-router")).toBe(true);
});

test("a Button in the row works by itself", async () => {
  const open = vi.fn();
  const remove = vi.fn();
  render(
    <ListItem title="Miso soup" onPress={open}>
      <Button onPress={remove}>remove</Button>
    </ListItem>,
  );
  await userEvent.click(screen.getByRole("button", { name: "remove" }));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(open).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole("button", { name: "Miso soup" }));
  expect(open).toHaveBeenCalledExactlyOnceWith();
});
