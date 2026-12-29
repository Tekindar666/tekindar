import { Linking } from "react-native";

/** Internal: opens what the device can open, like a website. */
export function openHref(href: string) {
  Linking.openURL(href).catch(() => {
    console.warn(
      `Can't open "${href}". For a page of the app, pass the router's Link as \`link\`.`,
    );
  });
}
