import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";
import query from "@tanstack/eslint-plugin-query";
const config = [
  ...next,
  ...typescript,
  ...query.configs["flat/recommended"],
  {
    ignores: [
      "**/.next/**",
      "**/next-env.d.ts",
      "**/.turbo/**",
      "storybook-static/**",
      "test-results/**",
      "playwright-report/**",
    ],
  },
  {
    settings: { next: { rootDir: ["apps/storefront/", "apps/admin/"] } },
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "@next/next/no-html-link-for-pages": "off",
      "import/no-cycle": "error",
    },
  },
  {
    files: ["**/*.tsx"],
    rules: {
      "no-restricted-globals": ["error", "fetch"],
      "no-restricted-imports": [
        "error",
        { patterns: ["**/apps/*/**", "**/packages/*/src/**"] },
      ],
    },
  },
];
export default config;
