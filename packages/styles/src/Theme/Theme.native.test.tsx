import { render, screen } from "@testing-library/react-native";
import { useColorScheme } from "react-native";
import { Text } from "../Text/Text";
import { palettes } from "../tokens";
import { Theme } from "./Theme";

jest.mock("react-native/Libraries/Utilities/useColorScheme", () => ({ default: jest.fn() }));

test.each(["light", "dark"] as const)("system follows a device in %s mode", async (scheme) => {
  jest.mocked(useColorScheme).mockReturnValue(scheme);
  await render(
    <Theme>
      <Text>rice</Text>
    </Theme>,
  );
  expect(screen.getByText("rice")).toHaveStyle({ color: palettes.zen[scheme].foreground });
});

test("a theme inside a theme only changes what's in it", async () => {
  jest.mocked(useColorScheme).mockReturnValue("dark");
  await render(
    <Theme mode="light">
      <Text>outer</Text>
      <Theme palette="still" mode="dark">
        <Text>inner</Text>
      </Theme>
    </Theme>,
  );
  expect(screen.getByText("outer")).toHaveStyle({ color: palettes.zen.light.foreground });
  expect(screen.getByText("inner")).toHaveStyle({ color: palettes.still.dark.foreground });
});

test("a component without a Theme says so", async () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  await expect(render(<Text>rice</Text>)).rejects.toThrow("Put a Theme around the app");
});
