import { fireEvent, render, screen, userEvent } from "@testing-library/react-native";
import { Theme } from "../Theme/Theme";
import { Dialog } from "./Dialog";

test("shows its text, and calls the right function", async () => {
  const onConfirm = jest.fn();
  const onCancel = jest.fn();
  await render(
    <Dialog
      title="Remove eggs?"
      confirm="Remove"
      cancelLabel="取消"
      danger
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      Recipes will miss them.
    </Dialog>,
    { wrapper: Theme },
  );
  expect(screen.getByRole("header", { name: "Remove eggs?" })).toBeOnTheScreen();
  expect(screen.getByText("Recipes will miss them.")).toBeOnTheScreen();

  await userEvent.press(screen.getByRole("button", { name: "Remove" }));
  expect(onConfirm.mock.calls).toEqual([[]]);
  expect(onCancel).not.toHaveBeenCalled();
  await userEvent.press(screen.getByRole("button", { name: "取消" }));
  expect(onCancel.mock.calls).toEqual([[]]);
});

test("the back button on Android cancels", async () => {
  const onCancel = jest.fn();
  await render(
    <Dialog title="Remove eggs?" confirm="Remove" onConfirm={() => {}} onCancel={onCancel} />,
    { wrapper: Theme },
  );
  const [modal] = screen.container.queryAll((element) => element.type === "Modal");
  if (!modal) throw new Error("No modal");
  await fireEvent(modal, "requestClose");
  expect(onCancel).toHaveBeenCalledTimes(1);
});
