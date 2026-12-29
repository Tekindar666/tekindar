import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Tag } from "./Tag";

test("leaves the # out of the text", () => {
  render(<Tag>fridge</Tag>);
  expect(screen.getByText("fridge").textContent).toBe("fridge");
});
