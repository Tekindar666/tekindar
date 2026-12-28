type Percent = `${number}%`;
type Length = number | Percent;
type LengthOrAuto = Length | "auto";

/** Where a component sits, never how it looks. Only values CSS and React Native both accept. */
export type Placement = {
  margin?: LengthOrAuto;
  marginTop?: LengthOrAuto;
  marginRight?: LengthOrAuto;
  marginBottom?: LengthOrAuto;
  marginLeft?: LengthOrAuto;
  width?: LengthOrAuto;
  minWidth?: Length;
  maxWidth?: Length;
  flex?: number;
  alignSelf?: "auto" | "flex-start" | "center" | "flex-end" | "stretch" | "baseline";
};
