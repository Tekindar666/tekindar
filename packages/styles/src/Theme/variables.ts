import * as tokens from "../tokens";

type Variables = Record<`--ts-${string}`, string | number>;

function group(name: string, values: Record<string, string | number>, unit = ""): Variables {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [`--ts-${name}-${key}`, `${value}${unit}`]),
  );
}

/** Turns the tokens into CSS variables: `space.md` becomes `--ts-space-md`. */
export function themeVariables(palette: tokens.Palette): Variables {
  const {
    light,
    dark,
  }: Record<tokens.ColorScheme, Record<string, string>> = tokens.palettes[palette];
  const colors = Object.fromEntries(
    Object.entries(light).map(([name, value]) => [name, `light-dark(${value}, ${dark[name]})`]),
  );
  // rem, so text follows the browser's font size setting.
  const fontSizes = Object.fromEntries(
    Object.entries(tokens.fontSize).map(([name, value]) => [name, value / 16]),
  );
  return {
    ...group("color", colors),
    ...group("space", tokens.space, "px"),
    ...group("font-size", fontSizes, "rem"),
    ...group("font-weight", tokens.fontWeight),
    ...group("line-height", tokens.lineHeight),
    ...group("font-family", tokens.fontFamily),
    ...group("radius", tokens.radius, "px"),
    ...group("size", tokens.size, "px"),
    ...group("opacity", tokens.opacity),
    ...group("duration", tokens.duration, "ms"),
  };
}
