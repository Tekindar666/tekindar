import { Theme } from "@tekindar/styles";
import { useEffect, useRef, useState } from "react";
import { examples } from "./examples";
import { onThemeChange, readTheme } from "./theme";

/** The whole page inside a preview's iframe: one example, in the chosen palette and mode. */
export function ExampleFrame({ name }: { name: string }) {
  const [theme, setTheme] = useState(readTheme);
  const content = useRef<HTMLDivElement>(null);
  const Example = examples[name];
  // The frame is as high as its content, which is too low for what opens over the page.
  const minHeight = /^(dialog|menu|toast)\//.test(name) ? 280 : undefined;

  useEffect(() => onThemeChange(() => setTheme(readTheme())), []);

  useEffect(() => {
    const element = content.current;
    const observer = new ResizeObserver(() => {
      window.frameElement?.setAttribute("style", `height: ${element?.offsetHeight}px`);
    });
    if (element) observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Theme {...theme}>
      <div ref={content} style={{ boxSizing: "border-box", padding: 24, minHeight }}>
        {Example && <Example />}
      </div>
    </Theme>
  );
}
