// ESLint flat config (playtest-10: `npm run lint` died with "couldn't
// find an eslint.config file" — the script and plugins were installed
// but the config was never committed, so lint had never actually run).
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

export default tseslint.config(
  {
    ignores: [
      "dist/**",
      ".output/**",
      ".tanstack/**",
      ".vercel/**",
      ".wrangler/**",
      "node_modules/**",
      "docs/**",
      "src/routeTree.gen.ts",
      "public/fonts/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}", "vite.config.ts"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // The game modules export helpers next to components by design
      // (camera/overlay/world); fast-refresh purity is not a correctness
      // gate here.
      "react-refresh/only-export-components": "off",
      // Empty catch blocks are the deliberate best-effort pattern in the
      // save/SW/audio paths; unused vars still error, args prefixed _
      // are intentional.
      "no-empty": ["error", { allowEmptyCatch: true }],
      // `any` at content-pack boundaries is warned, not errored:
      // strict typecheck is the type gate, lint is the correctness gate.
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["scripts/**/*.{mjs,mts}", "server/**/*.mjs", "*.config.mjs"],
    languageOptions: {
      ecmaVersion: 2022,
      // rendered-pass evaluates functions inside the page, so browser
      // globals appear in script files legitimately.
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      "no-empty": ["error", { allowEmptyCatch: true }],
      "@typescript-eslint/no-explicit-any": "warn",
      // Test/report scripts keep unused probes and counters around;
      // warn so they stay visible without blocking the gate.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // Prose/content audits deliberately match control characters,
      // literal space runs and irregular whitespace in story text.
      "no-control-regex": "off",
      "no-regex-spaces": "off",
      "no-irregular-whitespace": "off",
      "@typescript-eslint/no-unused-expressions": "off",
    },
  },
  {
    files: ["public/sw.js"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.serviceworker },
    },
    rules: {
      "no-empty": ["error", { allowEmptyCatch: true }],
    },
  },
  prettier,
);
