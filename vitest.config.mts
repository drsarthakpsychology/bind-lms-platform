import { transformWithOxc, type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import path from "node:path";

// Every test runs on the clock the live site runs on (UTC), whatever zone this
// machine is in. Code must show India time by saying so (Asia/Kolkata), never
// by trusting the machine. Test workers start after this, so they inherit it.
process.env.TZ = "UTC";

/**
 * A few tests read the phone app's own code to keep the two copies in step.
 * The app's tsconfig extends one from its own packages, and the website's
 * checks do not install those (GitHub runs only the root `npm ci`). Types are
 * dropped the same way without it, so app files are read without a tsconfig.
 */
const PHONE_APP = `${path.resolve(import.meta.dirname, "apps/mobile").replaceAll("\\", "/")}/`;
const phoneAppCode: Plugin = {
  name: "phone-app-code",
  enforce: "pre",
  async transform(code, id) {
    const file = id.split("?")[0]!;
    if (!file.startsWith(PHONE_APP) || !/\.tsx?$/.test(file)) return null;
    const { code: js, map } = await transformWithOxc(code, file, { tsconfig: false });
    return { code: js, map };
  },
};

export default defineConfig({
  plugins: [phoneAppCode],
  oxc: { exclude: [/\.js$/, `${PHONE_APP}**`] },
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
