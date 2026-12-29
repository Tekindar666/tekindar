import { messages } from "@meju/i18n";
import type { RecipeValues } from "@meju/recipes";
import { Theme } from "@tekindar/styles";
import { act, render, screen, userEvent } from "@testing-library/react-native";
import type { ComponentProps } from "react";
import { TextInput } from "react-native";
import { RecipeForm } from "./recipe-form";

const m = messages.en;

jest.mock("../locale-context", () => {
  const { messages: all } = jest.requireActual<typeof import("@meju/i18n")>("@meju/i18n");
  return { useAppLocale: () => ({ locale: "en", m: all.en }) };
});

async function setup(props: Partial<ComponentProps<typeof RecipeForm>> = {}) {
  const onSave = jest.fn<Promise<unknown>, [RecipeValues, string[]]>(async () => {});
  await render(
    <RecipeForm title={m.create} submitLabel={m.saveRecipe} onSave={onSave} {...props} />,
    { wrapper: Theme },
  );
  return onSave;
}

const field = (placeholder: string) => screen.getByPlaceholderText(placeholder);
const next = { submitEditing: true };
const pressSave = () => userEvent.press(screen.getByRole("button", { name: m.saveRecipe }));

const soup = {
  name: "Soup",
  instructions: "Boil",
  ingredients: [{ name: "water", amount: "1 l" }, { name: "salt" }],
  caloriesKcal: 20,
  proteinGrams: 0,
};

test("saves everything, also the unfinished ingredient and tag", async () => {
  const onSave = await setup();
  await userEvent.type(field(m.recipeName), " Soup ");
  await userEvent.type(field(m.instructions), "Boil");
  await userEvent.type(field(m.ingredientPlaceholder), "water", next);
  await userEvent.type(field(m.ingredientPlaceholder), "salt");
  await userEvent.type(field(m.ingredientAmountPlaceholder), "a bit");
  await userEvent.type(field(m.tagPlaceholder), "quick", next);
  await userEvent.type(field(m.tagPlaceholder), "cheap");
  await userEvent.type(field(m.proteinPlaceholder), "1,5");
  expect(onSave).not.toHaveBeenCalled();
  await pressSave();
  expect(onSave.mock.calls).toEqual([
    [
      {
        name: "Soup",
        instructions: "Boil",
        ingredients: [{ name: "water" }, { name: "salt", amount: "a bit" }],
        proteinGrams: 1.5,
      },
      ["quick", "cheap"],
    ],
  ]);
  // Without onClose, the form stays filled and can be used again.
  expect(field(m.recipeName)).toHaveDisplayValue(" Soup ");
  expect(field(m.recipeName)).toBeEnabled();
  expect(screen.queryByRole("button", { name: m.cancel })).toBeNull();
});

test("next in either half of the last ingredient row adds it, and keeps the keyboard open", async () => {
  await setup();
  await userEvent.type(field(m.ingredientPlaceholder), "rice");
  await userEvent.type(field(m.ingredientAmountPlaceholder), "200 g", next);
  expect(field(m.ingredientName)).toHaveDisplayValue("rice");
  expect(field(m.ingredientAmount)).toHaveDisplayValue("200 g");
  expect(field(m.ingredientPlaceholder)).toHaveDisplayValue("");
  expect(field(m.ingredientAmountPlaceholder)).toHaveDisplayValue("");
  const focused = expect.objectContaining({ placeholder: m.ingredientPlaceholder });
  expect(jest.mocked(TextInput.prototype.focus).mock.contexts).toEqual([
    expect.objectContaining({ props: focused }),
  ]);
  for (const placeholder of [
    m.ingredientPlaceholder,
    m.ingredientAmountPlaceholder,
    m.tagPlaceholder,
  ]) {
    expect(field(placeholder)).toHaveProp("submitBehavior", "submit");
  }
});

test("next without a name or tag adds nothing", async () => {
  await setup();
  await userEvent.type(field(m.ingredientAmountPlaceholder), "200 g", next);
  await userEvent.type(field(m.ingredientPlaceholder), "  ", next);
  await userEvent.type(field(m.tagPlaceholder), "  ", next);
  expect(screen.queryByPlaceholderText(m.ingredientName)).toBeNull();
  expect(screen.queryByPlaceholderText(m.tagName)).toBeNull();
  expect(field(m.ingredientAmountPlaceholder)).toHaveDisplayValue("200 g");
});

test("tags are kept as typed", async () => {
  await setup({ initialTags: ["quick"] });
  for (const placeholder of [m.tagName, m.tagPlaceholder]) {
    expect(field(placeholder)).toHaveProp("autoCapitalize", "none");
    expect(field(placeholder)).toHaveProp("autoCorrect", false);
  }
});

test("edit starts with the recipe, drops what is cleared, and closes after saving", async () => {
  const onClose = jest.fn();
  const onSave = await setup({ initialRecipe: soup, initialTags: ["quick", "cheap"], onClose });
  expect(field(m.instructions)).toHaveDisplayValue("Boil");
  expect(field(m.proteinPlaceholder)).toHaveDisplayValue("0");
  await userEvent.clear(screen.getAllByPlaceholderText(m.ingredientName)[0]);
  await userEvent.clear(screen.getAllByPlaceholderText(m.tagName)[0]);
  await userEvent.clear(field(m.caloriesPlaceholder));
  expect(onClose).not.toHaveBeenCalled();
  await pressSave();
  expect(onSave.mock.calls).toEqual([
    [
      { name: "Soup", instructions: "Boil", ingredients: [{ name: "salt" }], proteinGrams: 0 },
      ["cheap"],
    ],
  ]);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("cancel closes without saving", async () => {
  const onClose = jest.fn();
  const onSave = await setup({ initialRecipe: soup, onClose });
  await userEvent.press(screen.getByRole("button", { name: m.cancel }));
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onSave).not.toHaveBeenCalled();
});

test("a missing name shows an error and saves nothing", async () => {
  const onClose = jest.fn();
  const onSave = await setup({ onClose });
  await userEvent.type(field(m.recipeName), "  ");
  await pressSave();
  expect(screen.getByRole("alert")).toHaveTextContent(m.recipeNameRequired);
  expect(onSave).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();

  await userEvent.type(field(m.recipeName), "Soup");
  await pressSave();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(onSave).toHaveBeenCalledTimes(1);
});

test.each(["-3", "1.2.3", ".", "a lot"])(
  "%s as nutrition shows an error and saves nothing",
  async (text) => {
    const onSave = await setup({ initialRecipe: soup });
    await userEvent.type(field(m.fatPlaceholder), text);
    await pressSave();
    expect(screen.getByRole("alert")).toHaveTextContent(m.invalidNutrition);
    expect(field(m.fatPlaceholder)).toHaveDisplayValue(text);
    expect(onSave).not.toHaveBeenCalled();
  },
);

test("can't be changed or saved twice while saving, and keeps everything when that fails", async () => {
  const { promise, reject } = Promise.withResolvers<void>();
  const onSave = await setup({ initialRecipe: soup, onClose: jest.fn() });
  onSave.mockReturnValue(promise);
  await userEvent.type(field(m.ingredientPlaceholder), "rice");
  const button = screen.getByRole("button", { name: m.saveRecipe });
  // Two taps before the screen has changed.
  await act(async () => {
    button.props.onClick();
    button.props.onClick();
  });
  expect(onSave).toHaveBeenCalledTimes(1);
  for (const placeholder of [
    m.recipeName,
    m.instructions,
    m.ingredientPlaceholder,
    m.tagPlaceholder,
    m.fatPlaceholder,
  ]) {
    expect(field(placeholder)).toBeDisabled();
  }
  expect(screen.getByRole("button", { name: m.saving })).toBeBusy();
  expect(screen.getByRole("button", { name: m.cancel })).toBeDisabled();

  await act(async () => reject(new Error("offline")));
  expect(screen.getByRole("alert")).toHaveTextContent("offline");
  expect(field(m.recipeName)).toHaveDisplayValue("Soup");
  expect(field(m.recipeName)).toBeEnabled();
  expect(field(m.ingredientPlaceholder)).toHaveDisplayValue("rice");
  await pressSave();
  expect(onSave).toHaveBeenCalledTimes(2);
});
