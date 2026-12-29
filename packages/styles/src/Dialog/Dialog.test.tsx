import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { expect, test, vi } from "vitest";
import { Dialog } from "./Dialog";

function renderDialog(props: Partial<Parameters<typeof Dialog>[0]> = {}) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  const dialog = (
    <StrictMode>
      <Dialog
        title="Remove eggs?"
        confirm="Remove"
        onConfirm={onConfirm}
        onCancel={onCancel}
        {...props}
      >
        Recipes will miss them.
      </Dialog>
    </StrictMode>
  );
  return { onConfirm, onCancel, ...render(dialog) };
}

test("says its title and text, and calls the right function", async () => {
  const { onConfirm, onCancel } = renderDialog({ cancelLabel: "取消" });
  const dialog = screen.getByRole("dialog", { name: "Remove eggs?" });
  const text = document.getElementById(dialog.getAttribute("aria-describedby") ?? "");
  expect(text?.textContent).toBe("Recipes will miss them.");

  await userEvent.click(screen.getByRole("button", { name: "Remove" }));
  expect(onConfirm).toHaveBeenCalledExactlyOnceWith();
  expect(onCancel).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "取消" }));
  expect(onCancel).toHaveBeenCalledExactlyOnceWith();
});

test.each([
  { danger: true, focused: "Cancel" },
  { danger: false, focused: "Remove" },
])("danger=$danger starts on $focused", ({ danger, focused }) => {
  renderDialog({ danger });
  expect(document.activeElement?.textContent).toBe(focused);
});

test("Esc cancels, and it stays open until it isn't rendered", async () => {
  const { onCancel, unmount } = renderDialog();
  const dialog = screen.getByRole<HTMLDialogElement>("dialog");
  // What a browser does on Esc: this event, and close() if nothing prevents it.
  expect(fireEvent(dialog, new Event("cancel", { cancelable: true }))).toBe(false);
  expect(onCancel).toHaveBeenCalledTimes(1);

  await act(async () => dialog.close());
  expect(dialog.open).toBe(true);
  expect(onCancel).toHaveBeenCalledTimes(2);

  unmount();
  await act(async () => {});
  expect(dialog.open).toBe(false);
  expect(onCancel).toHaveBeenCalledTimes(2);
});
