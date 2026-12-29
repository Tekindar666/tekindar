const { globSync } = require("node:fs");
const path = require("node:path");

const docs = path.resolve(__dirname, "../styles-docs/src/content/docs");

/** Adds the addresses of the docs pages to app.json, like "forms/text-field". */
module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    docsPages: globSync("**/*.mdx", { cwd: docs }).map((file) => file.replace(".mdx", "")),
  },
});
