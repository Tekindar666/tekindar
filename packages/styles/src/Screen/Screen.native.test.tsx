import { render, screen } from "@testing-library/react-native";
import { Text } from "../Text/Text";
import { Theme } from "../Theme/Theme";
import { Screen } from "./Screen";

test.each([false, true])("screen readers find the title, hideTitle: %s", async (hideTitle) => {
  await render(
    <Screen title="Pantry" hideTitle={hideTitle}>
      <Text>eggs</Text>
    </Screen>,
    { wrapper: Theme },
  );
  expect(screen.getByRole("header", { name: "Pantry" })).toBeOnTheScreen();
});
