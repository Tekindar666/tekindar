import { messages } from "@meju/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Theme } from "@tekindar/styles";
import { render, screen, userEvent } from "@testing-library/react-native";
import { ActionSheetIOS } from "react-native";
import { LocaleProvider } from "../locale-context";
import { LanguageSelect } from "./language-select";

const { en, "zh-CN": zh } = messages;

jest.mock("expo-localization", () => ({ useLocales: () => [{ languageTag: "en-US" }] }));
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));

const setItem = jest.mocked(AsyncStorage.setItem);

async function setup() {
  await render(
    <LocaleProvider>
      <LanguageSelect />
    </LocaleProvider>,
    { wrapper: Theme },
  );
}

async function pick(label: string, index: number) {
  const show = jest
    .spyOn(ActionSheetIOS, "showActionSheetWithOptions")
    .mockImplementationOnce((_options, callback) => callback(index));
  await userEvent.press(screen.getByRole("combobox", { name: label }));
  return show.mock.lastCall?.[0].options;
}

test("saves the picked language and uses it", async () => {
  await setup();
  expect(await pick(en.language, 1)).toEqual(["English", "简体中文", en.cancel]);
  expect(setItem).toHaveBeenCalledWith("meju-locale", "zh-CN");
  expect(screen.getByLabelText(zh.language)).toHaveAccessibilityValue({ text: "简体中文" });
});

test("the language in use can be picked too, when the saved one couldn't be loaded", async () => {
  jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error("broken"));
  await setup();
  expect(screen.getByRole("alert")).toHaveTextContent(en.languageLoadError);
  expect(screen.getByLabelText(en.language)).toHaveAccessibilityValue({ text: "English" });
  await pick(en.language, 0);
  expect(setItem).toHaveBeenCalledWith("meju-locale", "en");
  expect(screen.queryByRole("alert")).toBeNull();
});

test("keeps the language when saving fails", async () => {
  setItem.mockRejectedValueOnce(new Error("full"));
  await setup();
  await pick(en.language, 1);
  expect(screen.getByRole("alert")).toHaveTextContent(en.languageSaveError);
  expect(screen.getByLabelText(en.language)).toBeEnabled();
});
