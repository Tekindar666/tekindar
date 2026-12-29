import { render, screen, userEvent } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Linking, Text as NativeText } from "react-native";
import { Text } from "../Text/Text";
import { Theme } from "../Theme/Theme";
import { fontSize } from "../tokens";
import { Link } from "./Link";

afterEach(() => jest.restoreAllMocks());

test("opens a website", async () => {
  const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  await render(<Link href="https://www.meju.app">meju</Link>, { wrapper: Theme });
  await userEvent.press(screen.getByRole("link", { name: "meju" }));
  expect(openURL).toHaveBeenCalledWith("https://www.meju.app");
});

test("warns when it can't open the href", async () => {
  jest.spyOn(Linking, "openURL").mockRejectedValue(new Error("Unable to open URL"));
  const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  await render(<Link href="/pantry">pantry</Link>, { wrapper: Theme });
  await userEvent.press(screen.getByRole("link", { name: "pantry" }));
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("/pantry"));
});

test("leaves opening to the router's link component", async () => {
  const openURL = jest.spyOn(Linking, "openURL");
  const navigate = jest.fn();
  function RouterLink({ href, ...props }: { href: string; children: ReactNode }) {
    return <NativeText {...props} onPress={() => navigate(href)} />;
  }
  await render(
    <Link href="/pantry" link={RouterLink}>
      pantry
    </Link>,
    { wrapper: Theme },
  );
  await userEvent.press(screen.getByRole("link", { name: "pantry" }));
  expect(navigate).toHaveBeenCalledWith("/pantry");
  expect(openURL).not.toHaveBeenCalled();
});

test("takes over the font of the text around it", async () => {
  await render(
    <Text size="sm">
      See <Link href="https://www.meju.app">meju</Link>
    </Text>,
    { wrapper: Theme },
  );
  expect(screen.getByText("meju")).not.toHaveStyle({ fontSize: fontSize.md });
});
