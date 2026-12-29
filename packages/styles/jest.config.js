const { dirname } = require("node:path");

// The native tests. The web tests run in Vitest.
module.exports = {
  preset: "@react-native/jest-preset",
  testMatch: ["**/*.native.test.tsx"],
  setupFiles: ["./src/test-setup.native.ts"],
  clearMocks: true,
  // The first run compiles React Native, which takes longer than the default 5 seconds.
  testTimeout: 60_000,
  // pnpm keeps packages in node_modules/.pnpm, which the preset's own pattern doesn't expect.
  transformIgnorePatterns: ["node_modules/(?!\\.pnpm|((jest-)?react-native|@react-native)[^/]*/)"],
  // The preset can find the react-native of another app in this repo, with that app's React.
  moduleNameMapper: { "^react($|/.*)": `${dirname(require.resolve("react/package.json"))}$1` },
};
