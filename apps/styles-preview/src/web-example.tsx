"use dom";

import { Theme, type Mode, type Palette } from "@tekindar/styles";
import type { DOMProps } from "expo/dom";
import { examples } from "./examples";

type Props = {
  name: string;
  palette: Palette;
  mode: Mode;
  dom?: DOMProps;
};

/** One example in a webview. Everything in here gets the web files of the package. */
export default function WebExample({ name, palette, mode }: Props) {
  const Example = examples[name]?.default;
  // The webview is as high as its content, which is too low for what opens over the page.
  const minHeight = /^(dialog|menu|toast)\//.test(name) ? 280 : undefined;
  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <style>{"body { margin: 0 }"}</style>
      <Theme palette={palette} mode={mode}>
        {/* Room for the focus outline. */}
        <div style={{ padding: 8, minHeight }}>{Example && <Example />}</div>
      </Theme>
    </div>
  );
}
