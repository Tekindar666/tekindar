import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

const group = (label, directory) => ({ label, items: [{ autogenerate: { directory } }] });

export default defineConfig({
  site: "https://tekindar666.github.io",
  base: "/tekindar/",
  integrations: [
    react(),
    starlight({
      title: "styles",
      customCss: ["./src/site.css"],
      sidebar: [
        { label: "Getting started", link: "/" },
        "theming",
        group("Layout", "layout"),
        group("Text", "text"),
        group("Actions", "actions"),
        group("Forms", "forms"),
        group("Lists", "lists"),
        group("Feedback", "feedback"),
        group("Navigation", "navigation"),
      ],
    }),
  ],
});
