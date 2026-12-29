import Constants from "expo-constants";

const site = "https://tekindar666.github.io/tekindar/";

// From app.config.js.
const pages: string[] = Constants.expoConfig?.extra?.docsPages ?? [];

/** The docs page of a component, by its folder in the examples. Without a page, the docs' home. */
export function docsUrl(slug?: string) {
  const file = slug === "theme" ? "theming" : slug;
  const page = pages.find((path) => path.split("/").at(-1) === file);
  return page ? `${site}${page}/` : site;
}
