import { messages } from "@meju/i18n";
import type { RecipeValues } from "@meju/recipes";
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { LocaleProvider } from "../LocaleProvider";
import { RecipeForm } from "./RecipeForm";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {} }) }));
afterEach(cleanup);

const m = messages.en;

function setup(props: Partial<ComponentProps<typeof RecipeForm>> = {}) {
  const onSave = vi.fn<(values: RecipeValues, tags: string[]) => Promise<void>>(async () => {});
  render(
    <LocaleProvider initialLocale="en">
      <RecipeForm title={m.create} submitLabel={m.saveRecipe} showTags onSave={onSave} {...props} />
    </LocaleProvider>,
  );
  return onSave;
}

const field = (placeholder: string) => screen.getByPlaceholderText<HTMLInputElement>(placeholder);
const pressSave = () => userEvent.click(screen.getByRole("button", { name: m.saveRecipe }));

const soup = {
  name: "Soup",
  instructions: "Boil",
  ingredients: [{ name: "water", amount: "1 l" }, { name: "salt" }],
  caloriesKcal: 20,
  proteinGrams: 0,
};

test("saves everything, also the unfinished ingredient and tag", async () => {
  const onSave = setup();
  await userEvent.type(field(m.recipeName), " Soup ");
  await userEvent.type(field(m.instructions), "Boil{Enter}Eat");
  await userEvent.type(field(m.ingredientPlaceholder), "water{Enter}");
  await userEvent.type(field(m.ingredientPlaceholder), "salt");
  await userEvent.type(field(m.ingredientAmountPlaceholder), "a bit");
  await userEvent.type(field(m.tagPlaceholder), "quick{Enter}cheap");
  await userEvent.type(field(m.proteinPlaceholder), "1.5");
  expect(onSave).not.toHaveBeenCalled();
  await pressSave();
  expect(onSave.mock.calls).toEqual([
    [
      {
        name: "Soup",
        instructions: "Boil\nEat",
        ingredients: [{ name: "water" }, { name: "salt", amount: "a bit" }],
        proteinGrams: 1.5,
      },
      ["quick", "cheap"],
    ],
  ]);
});

test("Enter in either half of the last ingredient row adds it and goes back to the name", async () => {
  const onSave = setup();
  await userEvent.type(field(m.ingredientPlaceholder), "rice");
  await userEvent.type(field(m.ingredientAmountPlaceholder), "200 g{Enter}");
  expect(field(m.ingredientName).value).toBe("rice");
  expect(field(m.ingredientAmount).value).toBe("200 g");
  expect(field(m.ingredientPlaceholder).value).toBe("");
  expect(document.activeElement).toBe(field(m.ingredientPlaceholder));

  await userEvent.keyboard("{Enter}");
  expect(screen.getAllByPlaceholderText(m.ingredientName)).toHaveLength(1);
  expect(onSave).not.toHaveBeenCalled();
});

test("Enter that picks a Chinese word adds and saves nothing", async () => {
  const onSave = setup({ initialRecipe: soup });
  await userEvent.type(field(m.ingredientPlaceholder), "米");
  await userEvent.type(field(m.tagPlaceholder), "快");
  for (const placeholder of [m.recipeName, m.ingredientPlaceholder, m.tagPlaceholder]) {
    fireEvent.keyDown(field(placeholder), { key: "Enter", isComposing: true });
    fireEvent.keyDown(field(placeholder), { key: "Enter", keyCode: 229 });
  }
  expect(screen.getAllByPlaceholderText(m.ingredientName)).toHaveLength(2);
  expect(screen.queryByPlaceholderText(m.tagName)).toBeNull();
  expect(onSave).not.toHaveBeenCalled();
});

test.each([m.recipeName, m.caloriesPlaceholder])("Enter in %s saves", async (placeholder) => {
  const onSave = setup({ initialRecipe: soup });
  await userEvent.type(field(placeholder), "{Enter}");
  expect(onSave).toHaveBeenCalledOnce();
});

test("edit starts with the recipe, and drops what is cleared", async () => {
  const onSave = setup({
    initialRecipe: soup,
    initialTags: ["quick", "cheap"],
    cancelHref: "/recipe/1",
  });
  expect(screen.getByRole("link", { name: m.cancel }).getAttribute("href")).toBe("/recipe/1");
  expect(field(m.proteinPlaceholder).value).toBe("0");
  await userEvent.clear(screen.getAllByPlaceholderText(m.ingredientName)[0]);
  await userEvent.clear(screen.getAllByPlaceholderText(m.tagName)[0]);
  await userEvent.clear(field(m.caloriesPlaceholder));
  await pressSave();
  expect(onSave.mock.calls).toEqual([
    [
      { name: "Soup", instructions: "Boil", ingredients: [{ name: "salt" }], proteinGrams: 0 },
      ["cheap"],
    ],
  ]);
});

test("a missing name shows an error, gets the focus and saves nothing", async () => {
  const onSave = setup();
  await userEvent.type(field(m.recipeName), "  ");
  expect(screen.queryByText(m.recipeNameRequired)).toBeNull();
  await pressSave();
  expect(screen.getByText(m.recipeNameRequired).getAttribute("role")).toBe("alert");
  expect(document.activeElement).toBe(field(m.recipeName));
  expect(onSave).not.toHaveBeenCalled();
});

test("a negative number shows an error, gets the focus and saves nothing", async () => {
  const onSave = setup({ initialRecipe: soup });
  await userEvent.type(field(m.fatPlaceholder), "-3");
  await pressSave();
  expect(screen.getByText(m.invalidNutrition)).toBeDefined();
  expect(document.activeElement).toBe(field(m.fatPlaceholder));
  expect(onSave).not.toHaveBeenCalled();
});

test("text that isn't a number saves nothing", async () => {
  const onSave = setup({ initialRecipe: soup });
  // jsdom can't type letters in a number field. In a browser, that makes it invalid like this.
  field(m.fatPlaceholder).setCustomValidity("Enter a number");
  await pressSave();
  expect(onSave).not.toHaveBeenCalled();
});

test("can't be changed or saved twice while saving, and keeps everything when that fails", async () => {
  const { promise, reject } = Promise.withResolvers<void>();
  const onSave = setup({ initialRecipe: soup });
  onSave.mockReturnValue(promise);
  await userEvent.type(field(m.ingredientPlaceholder), "rice");
  await pressSave();
  expect(screen.getAllByRole("textbox").every((input) => input.matches(":disabled"))).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: m.saving }));
  expect(onSave).toHaveBeenCalledOnce();

  reject(new Error("offline"));
  expect(await screen.findByText("offline")).toBeDefined();
  expect(field(m.recipeName).value).toBe("Soup");
  expect(field(m.recipeName).matches(":disabled")).toBe(false);
  expect(field(m.ingredientPlaceholder).value).toBe("rice");
  expect(screen.getByRole("button", { name: m.saveRecipe })).toBeDefined();
});

test("Up and Down go through all fields", async () => {
  setup();
  const order = [
    m.recipeName,
    m.instructions,
    m.ingredientPlaceholder,
    m.ingredientAmountPlaceholder,
    m.tagPlaceholder,
    m.caloriesPlaceholder,
    m.proteinPlaceholder,
    m.fatPlaceholder,
  ].map(field);
  order[0].focus();
  for (const next of order.slice(1)) {
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(next);
  }
  for (const previous of order.slice(0, -1).toReversed()) {
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(previous);
  }
});

test("Up and Down never change a number, also at the last field", () => {
  setup({ initialRecipe: { ...soup, fatGrams: 3 } });
  const fat = field(m.fatPlaceholder);
  fat.focus();
  for (const key of ["ArrowDown", "ArrowUp"]) {
    const event = createEvent.keyDown(fat, { key });
    fireEvent(fat, event);
    expect(event.defaultPrevented).toBe(true);
  }
});

test("Up and Down stay in the instructions until their start or end", () => {
  setup({ initialRecipe: soup });
  const instructions = field(m.instructions);
  instructions.focus();
  const press = (key: string, at: number, init = {}) => {
    instructions.setSelectionRange(at, at);
    fireEvent.keyDown(instructions, { key, ...init });
  };
  press("ArrowDown", 2);
  press("ArrowUp", 2);
  press("ArrowDown", 4, { shiftKey: true });
  press("ArrowDown", 4, { isComposing: true });
  expect(document.activeElement).toBe(instructions);
  press("ArrowUp", 0);
  expect(document.activeElement).toBe(field(m.recipeName));
});
