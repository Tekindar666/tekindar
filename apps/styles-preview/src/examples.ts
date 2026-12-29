import type { ComponentType } from "react";

const modules = require.context("../../../packages/styles/examples", true, /\.tsx$/);
const names = modules.keys().map((path) => path.replace("./", "").replace(".tsx", ""));

// babel.config.js adds the source.
type ExampleModule = { default: ComponentType; source: string };

/** By name, like "button/variants". */
export const examples: Record<string, ExampleModule | undefined> = Object.fromEntries(
  names.map((name) => [name, modules<ExampleModule>(`./${name}.tsx`)]),
);

type ExampleInfo = {
  name: string;
  title: string;
  isWebOnly: boolean;
  source: string;
};

type ComponentInfo = {
  /** Its folder: "number-field". */
  slug: string;
  title: string;
  examples: ExampleInfo[];
};

export const components: ComponentInfo[] = [];

for (const name of names) {
  const [slug = "", file = ""] = name.split("/");
  let component = components.find((other) => other.slug === slug);
  if (!component) {
    component = { slug, title: toComponentName(slug), examples: [] };
    components.push(component);
  }
  component.examples.push({
    name,
    title: file.replace(".web", "").replaceAll("-", " "),
    isWebOnly: file.endsWith(".web"),
    source: examples[name]?.source.trim() ?? "",
  });
}

/** "number-field" becomes "NumberField". */
function toComponentName(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}
