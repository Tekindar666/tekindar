import { palettes, Stack, Theme, Toggle, type Mode, type Palette } from "@tekindar/styles";
import { StatusBar } from "expo-status-bar";
import { createContext, useContext, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";

type Look = { palette: Palette; mode: Mode; version: "native" | "web" };
const paletteNames = Object.keys(palettes).filter((name): name is Palette => name in palettes);
const statusBar = { system: "auto", light: "dark", dark: "light" } as const;

type LookState = { look: Look; change: (part: Partial<Look>) => void };

const LookContext = createContext<LookState | null>(null);

/** The choices that apply to the whole app, kept while it's open. */
export function LookProvider({ children }: { children: ReactNode }) {
  const [look, setLook] = useState<Look>({ palette: "zen", mode: "system", version: "native" });
  const change = (part: Partial<Look>) => setLook((current) => ({ ...current, ...part }));
  return (
    <LookContext value={{ look, change }}>
      <Theme palette={look.palette} mode={look.mode}>
        <StatusBar style={statusBar[look.mode]} />
        {children}
      </Theme>
    </LookContext>
  );
}

export function useLook() {
  const state = useContext(LookContext);
  if (!state) throw new Error("useLook needs a LookProvider around it");
  return state;
}

/** For what isn't made with the library, like the navigation header. */
export function useColors() {
  const { palette, mode } = useLook().look;
  const device = useColorScheme() === "dark" ? "dark" : "light";
  return palettes[palette][mode === "system" ? device : mode];
}

export function Choice<Value extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly Value[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <Stack direction="row">
      {options.map((option) => (
        <Toggle key={option} on={option === value} onChange={() => onChange(option)}>
          {option}
        </Toggle>
      ))}
    </Stack>
  );
}

export function LookChoices() {
  const { look, change } = useLook();
  return (
    <Stack direction="row" justify="between" gap="xs" wrap>
      <Choice
        options={paletteNames}
        value={look.palette}
        onChange={(palette) => change({ palette })}
      />
      <Choice
        options={["system", "light", "dark"]}
        value={look.mode}
        onChange={(mode) => change({ mode })}
      />
    </Stack>
  );
}
