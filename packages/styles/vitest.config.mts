import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    // These run in Jest, which React Native needs.
    exclude: [...configDefaults.exclude, "**/*.native.test.tsx"],
    setupFiles: ["src/test-setup.ts"],
  },
});
