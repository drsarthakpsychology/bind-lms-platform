import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import eslintConfigPrettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Formatting is owned by Prettier (prettier.config.mjs) — turn off the
  // ESLint rules that would fight it. Last, so it overrides the configs above.
  eslintConfigPrettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vercel build output (generated, not source).
    ".vercel/**",
    // One-off knowledge-base build pipeline (PDF extraction, FDA fetch,
    // seeding). Developer tools that parse external data; not app code.
    "scripts/psychopharm/**",
    // Claude Code skill tooling (helper scripts for the auditing skill).
    ".claude/skills/**",
    // The phone app has its own lint, types and tests (apps/mobile).
    "apps/**",
    // Local git worktrees (never linted in CI, but present locally).
    ".claude/worktrees/**",
    // Local Supabase generated state (gitignored; a generated edge-runtime
    // bundle sits here and is not source code).
    "supabase/.temp/**",
    // The built 3D clinic of the homepage (minified, with three.js inside).
    "public/front/toy/**",
    // Vendored third-party builds (minified, with their own licence).
    "src/vendor/**",
  ]),
]);

export default eslintConfig;
