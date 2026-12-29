import { render, screen, userEvent } from "@testing-library/react-native";
import { cloneElement, isValidElement, type ReactNode } from "react";
import { Linking } from "react-native";
import { Button } from "../Button/Button";
import { Tag } from "../Tag/Tag";
import { Theme } from "../Theme/Theme";
import { ListItem } from "./ListItem";

afterEach(() => jest.restoreAllMocks());

test("a plain row has nothing to press", async () => {
  await render(<ListItem title="eggs" detail="6 left" />, { wrapper: Theme });
  expect(screen.getByText("6 left")).toBeOnTheScreen();
  expect(screen.queryByRole("button")).toBeNull();
});

test("the whole row can be pressed, and a Button in it works by itself", async () => {
  const open = jest.fn();
  const remove = jest.fn();
  await render(
    <ListItem title="Miso soup" detail="10 minutes" onPress={open}>
      <Tag>soup</Tag>
      <Button onPress={remove}>remove</Button>
    </ListItem>,
    { wrapper: Theme },
  );
  await userEvent.press(screen.getByRole("button", { name: "remove" }));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(open).not.toHaveBeenCalled();

  await userEvent.press(screen.getByRole("button", { name: "Miso soup, 10 minutes" }));
  expect(open.mock.calls).toEqual([[]]);

  await userEvent.press(screen.getByLabelText("soup"));
  expect(open).toHaveBeenCalledTimes(2);
});

test("opens a website", async () => {
  const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  await render(<ListItem title="meju" href="https://www.meju.app" />, { wrapper: Theme });
  await userEvent.press(screen.getByRole("link", { name: "meju" }));
  expect(openURL).toHaveBeenCalledWith("https://www.meju.app");
});

test("leaves opening to the router's link component", async () => {
  const navigate = jest.fn();
  // Like expo-router's: with asChild, it gives its only child what it needs.
  function RouterLink(props: { href: string; asChild?: boolean; children: ReactNode }) {
    if (!props.asChild || !isValidElement<object>(props.children)) throw new Error("No child");
    return cloneElement(props.children, { onPress: () => navigate(props.href) });
  }
  await render(<ListItem title="Miso soup" href="/recipe/1" link={RouterLink} />, {
    wrapper: Theme,
  });
  await userEvent.press(screen.getByRole("link", { name: "Miso soup" }));
  expect(navigate.mock.calls).toEqual([["/recipe/1"]]);
});
