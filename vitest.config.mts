import { defineConfig } from "vitest/config";
import path from "node:path";

// Every test runs on the clock the live site runs on (UTC), whatever zone this
// machine is in. Code must show India time by saying so (Asia/Kolkata), never
// by trusting the machine. Test workers start after this, so they inherit it.
process.env.TZ = "UTC";

export default defineConfig({
  test: {
    // Rendering big modules and 3D fallbacks is slow when many checks share the machine.
    testTimeout: 20_000,
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx", "tests/**/*.test.ts"],
    // jest-dom matchers (toBeInTheDocument, …) for component tests. Component
    // tests opt into a DOM with a `// @vitest-environment jsdom` docblock.
    setupFiles: ["vitest.setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
});
