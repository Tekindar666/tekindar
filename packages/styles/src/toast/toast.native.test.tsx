import { act, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo, Text as NativeText } from "react-native";
import { Dialog } from "../Dialog/Dialog";
import { Theme } from "../Theme/Theme";
import { toast } from "./toast";

const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

beforeEach(() => jest.useFakeTimers());
afterEach(async () => {
  await wait(5000);
  jest.useRealTimers();
});

test("shows the newest message, once, and removes it", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions");
  await render(
    <Theme>
      <Theme mode="dark">
        <NativeText>rice</NativeText>
      </Theme>
    </Theme>,
  );
  toast("Added eggs");
  await wait(200);
  toast("Added rice");
  expect(announce).toHaveBeenLastCalledWith("Added rice", { queue: true });
  await wait(200);
  expect(screen.queryByText("Added eggs")).toBeNull();
  expect(screen.getByText("Added rice")).toBeOnTheScreen();
  await wait(3000);
  expect(screen.queryByText("Added rice")).toBeNull();
});

test("shows up in an open Dialog too, and stays when it closes", async () => {
  const dialog = <Dialog title="Sure?" confirm="Yes" onConfirm={() => {}} onCancel={() => {}} />;
  const { rerender } = await render(<Theme>{dialog}</Theme>);
  toast("Saved");
  await wait(200);
  expect(screen.getAllByText("Saved")).toHaveLength(2);
  await rerender(
    <Theme>
      <NativeText>rice</NativeText>
    </Theme>,
  );
  expect(screen.getAllByText("Saved")).toHaveLength(1);
});
