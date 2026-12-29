const { dirname } = require("node:path");

// Both the app and the packages it uses get the app's own copy of these. This repo has two versions
// of React.
const folder = (name) => dirname(require.resolve(`${name}/package.json`));

module.exports = {
  preset: "@react-native/jest-preset",
  setupFiles: ["./src/test-setup.ts"],
  clearMocks: true,
  // The first run compiles React Native, which takes longer than the default 5 seconds.
  testTimeout: 60_000,
  // Here and not in a babel.config.js, because Expo would use that for the app too.
  transform: {
    "\\.[jt]sx?$": [
      "babel-jest",
      { presets: ["@react-native/babel-preset"], babelrc: false, configFile: false },
    ],
  },
  // pnpm keeps packages in node_modules/.pnpm, which the preset's own pattern doesn't expect.
  transformIgnorePatterns: ["node_modules/(?!\\.pnpm|((jest-)?react-native|@react-native)[^/]*/)"],
  moduleNameMapper: {
    "^react($|/.*)": `${folder("react")}$1`,
    "^react-native$": folder("react-native"),
    "^react-native-safe-area-context($|/.*)": `${folder("react-native-safe-area-context")}$1`,
  },
};
