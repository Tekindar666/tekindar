import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/lib/augments/source.live.ts", "src/lib/mayhem/source.live.ts"],
    testTimeout: 25_000,
  },
});
