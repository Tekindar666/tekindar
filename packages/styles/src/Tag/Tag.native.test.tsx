import { render, screen } from "@testing-library/react-native";
import { Theme } from "../Theme/Theme";
import { Tag } from "./Tag";

test("shows a #, and leaves it out for screen readers", async () => {
  await render(<Tag>fridge</Tag>, { wrapper: Theme });
  expect(screen.getByLabelText("fridge")).toHaveTextContent("#fridge");
});
