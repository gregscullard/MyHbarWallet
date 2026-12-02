// Prettier has a rigidly sectarian formatting standard
// This is why we do not run it
// https://github.com/prettier/prettier/issues/5246
// https://github.com/prettier/prettier/issues/5501
import globals from "globals";
import pluginVue from "eslint-plugin-vue";
import {
  defineConfigWithVueTs,
  vueTsConfigs,
} from "@vue/eslint-config-typescript";
import importX from "eslint-plugin-import-x";
import cypress from "eslint-plugin-cypress";

export default defineConfigWithVueTs(
  {
    ignores: ["dist/**", "dist_electron/**", "coverage/**", "node_modules/**"],
  },
  pluginVue.configs["flat/recommended"],
  vueTsConfigs.recommended,
  importX.flatConfigs.recommended,
  {
    rules: {
      // Module resolution is checked by the TypeScript compiler
      "import-x/no-unresolved": "off",
      "import-x/namespace": "off",
      "import-x/named": "off",
      "import-x/default": "off",
      "import-x/no-named-as-default": "off",
      "import-x/no-named-as-default-member": "off",
      // Rules newer than the original config: kept as warnings
      "prefer-const": "warn",
      "@typescript-eslint/no-unused-vars": "warn",
      "vue/block-lang": "warn",
      "@typescript-eslint/no-unused-expressions": "warn",
      "vue/multi-word-component-names": "off",
      "vue/no-reserved-component-names": "off",
      "import-x/order": [
        "warn",
        {
          groups: ["builtin", "external", "parent", "sibling", "index"],
          "newlines-between": "always",
        },
      ],
    },
  },
  {
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: { globals: globals.node },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  {
    // The Cypress plugin is registered without its recommended rules, as before
    files: ["tests/**/*.ts"],
    plugins: { cypress },
    rules: { strict: "off" },
  }
);
