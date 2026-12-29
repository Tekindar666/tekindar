const path = require("node:path");

const examples = path.resolve(__dirname, "../../packages/styles/examples") + path.sep;

/** Gives every example `export const source = "…"`: the text of its own file, to show as code. */
function exportSource({ types: t }) {
  return {
    visitor: {
      Program(program, { file, filename }) {
        if (!filename?.startsWith(examples)) return;
        const source = t.variableDeclarator(t.identifier("source"), t.stringLiteral(file.code));
        program.pushContainer(
          "body",
          t.exportNamedDeclaration(t.variableDeclaration("const", [source])),
        );
      },
    },
  };
}

module.exports = (api) => {
  api.cache(true);
  return { presets: ["expo/internal/babel-preset"], plugins: [exportSource] };
};
