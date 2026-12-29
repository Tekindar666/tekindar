import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { Nav } from "./Nav";

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

const items = [
  { href: "/recipe", label: "recipes" },
  { href: "/pantry", label: "pantry" },
];

function RouterLink({ children, ...props }: ComponentProps<"a">) {
  return (
    <a data-router {...props}>
      {children}
    </a>
  );
}

test("marks only the current page", () => {
  render(<Nav items={items} current="/pantry" />);
  expect(screen.getByRole("link", { current: "page" }).textContent).toBe("pantry");
});

test("marks nothing when no item is current", () => {
  render(<Nav items={items} current={null} />);
  expect(screen.queryByRole("link", { current: "page" })).toBeNull();
});

test("renders the router's link component", () => {
  render(<Nav items={items} current="/recipe" link={RouterLink} />);
  const link = screen.getByRole("link", { name: "recipes" });
  expect(link.hasAttribute("data-router")).toBe(true);
  expect(link.getAttribute("href")).toBe("/recipe");
});

test("label names it for screen readers", () => {
  const { rerender } = render(<Nav items={items} current={null} />);
  expect(screen.getByRole("navigation", { name: "Main" })).toBeDefined();
  rerender(<Nav items={items} current={null} label="主导航" />);
  expect(screen.getByRole("navigation", { name: "主导航" })).toBeDefined();
});
