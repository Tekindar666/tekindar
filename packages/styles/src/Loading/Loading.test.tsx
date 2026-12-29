import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Loading } from "./Loading";

test("is a status with a label", () => {
  const { rerender } = render(<Loading />);
  expect(screen.getByRole("status").textContent).toBe("Loading");
  rerender(<Loading label="Loading recipes" />);
  expect(screen.getByRole("status").textContent).toBe("Loading recipes");
});
