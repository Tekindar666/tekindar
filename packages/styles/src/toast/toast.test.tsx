import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Dialog } from "../Dialog/Dialog";
import { Theme } from "../Theme/Theme";
import { toast } from "./toast";

function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  wait(5000);
  vi.useRealTimers();
});

test("shows the newest message, once, and removes it", () => {
  render(
    <Theme>
      <Theme mode="dark">rice</Theme>
    </Theme>,
  );
  const status = screen.getByRole("status");
  toast("Added eggs");
  toast("Added rice");
  wait(200);
  expect(status.textContent).toBe("Added rice");

  toast("Added tofu");
  wait(2000);
  expect(status.textContent).toBe("Added tofu");
  wait(1000);
  expect(status.textContent).toBe("");
});

test("the same message again is a new one for screen readers", () => {
  render(<Theme>rice</Theme>);
  toast("Saved");
  wait(200);
  const first = screen.getByText("Saved");
  toast("Saved");
  wait(200);
  expect(screen.getByText("Saved")).not.toBe(first);
});

test("shows up in an open Dialog too, and stays when it closes", () => {
  const dialog = <Dialog title="Sure?" confirm="Yes" onConfirm={() => {}} onCancel={() => {}} />;
  const { rerender } = render(<Theme>{dialog}</Theme>);
  toast("Saved");
  wait(200);
  expect(within(screen.getByRole("dialog")).getByRole("status").textContent).toBe("Saved");
  rerender(<Theme>rice</Theme>);
  expect(screen.getByRole("status").textContent).toBe("Saved");
});
