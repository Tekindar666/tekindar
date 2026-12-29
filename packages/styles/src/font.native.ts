import { fontSize, fontWeight, lineHeight } from "./tokens";

/** Font styles from the tokens. The font family is left out: the default is the system font. */
export function font(
  size: keyof typeof fontSize,
  weight: keyof typeof fontWeight = "regular",
  line: keyof typeof lineHeight = "body",
) {
  return {
    fontSize: fontSize[size],
    fontWeight: fontWeight[weight],
    lineHeight: fontSize[size] * lineHeight[line],
  };
}
