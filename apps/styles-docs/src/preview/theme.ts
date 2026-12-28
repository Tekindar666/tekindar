// The tokens file, not the package: importing that would add its CSS to the docs pages.
import { palettes, type Mode, type Palette } from "@tekindar/styles/src/tokens";

export const choices = {
  palette: Object.keys(palettes),
  mode: ["system", "light", "dark"],
};

type PreviewTheme = { palette: Palette; mode: Mode };

const storageKey = "styles-docs-preview";

function isPalette(value: unknown): value is Palette {
  return typeof value === "string" && value in palettes;
}

function isMode(value: unknown): value is Mode {
  return value === "light" || value === "dark" || value === "system";
}

export function readTheme(): PreviewTheme {
  const saved = new URLSearchParams(localStorage.getItem(storageKey) ?? "");
  const palette = saved.get("palette");
  const mode = saved.get("mode");
  return {
    palette: isPalette(palette) ? palette : "zen",
    mode: isMode(mode) ? mode : "system",
  };
}

export function saveChoice(name: string, value: string) {
  localStorage.setItem(
    storageKey,
    new URLSearchParams({ ...readTheme(), [name]: value }).toString(),
  );
}

/** Runs when the choice changes in another document: the docs page, or another tab. */
export function onThemeChange(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}
