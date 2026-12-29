import { render, screen } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";
import { Theme } from "../Theme/Theme";
import { Loading } from "./Loading";

test("is announced, after what's being said", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions");
  await render(<Loading label="Loading recipes" />, { wrapper: Theme });
  expect(screen.getByText("Loading recipes")).toBeOnTheScreen();
  expect(announce.mock.calls).toEqual([["Loading recipes", { queue: true }]]);
});
