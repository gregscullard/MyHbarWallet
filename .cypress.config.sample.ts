// Template for .cypress.config.ts, which is not committed because it holds the
// test accounts' keys and phrases. `npm run test:e2e:accounts` creates
// .cypress.config.ts from this file (or updates it) with new accounts and
// keys. Cypress is started with --config-file .cypress.config.ts
import { defineConfig } from "cypress";

export default defineConfig({
  fixturesFolder: "tests/cypress/fixtures",
  screenshotsFolder: "tests/cypress/screenshots",
  videosFolder: "tests/cypress/videos",
  video: true,
  expose: {
      "KEY_ACCOUNT_ID": "",
      "KEY_PRIVATE_KEY": "",
      "KEY_PUBLIC_KEY": "",
      "KEYSTORE_ACCOUNT_ID": "",
      "KEYSTORE_PASSWORD": "Harriet Porber And The Bad Boy Parasaurolophus",
      "MNEMONIC24_ACCOUNT_ID": "",
      "MNEMONIC24_PHRASE": "",
      "MNEMONIC24P_ACCOUNT_ID": "",
      "MNEMONIC24P_PASSWORD": "Harriet Porber And The Bad Boy Parasaurolophus",
      "MNEMONIC24P_PHRASE": "",
      "MNEMONIC22L_ACCOUNT_ID": "",
      "MNEMONIC22L_PHRASE": "",
      "MNEMONIC24L_ACCOUNT_ID": "",
      "MNEMONIC24L_PHRASE": "",
      "MNEMONIC12_ACCOUNT_ID": "",
      "MNEMONIC12_PHRASE": ""
    },
  e2e: {
    baseUrl: "http://localhost:3000",
    specPattern: "tests/cypress/integration/**/*.spec.ts",
    supportFile: "tests/cypress/support/e2e.ts",
  },
  component: {
    specPattern: "tests/cypress/components/**/*.spec.ts",
    supportFile: "tests/cypress/support/component.ts",
    indexHtmlFile: "tests/cypress/support/component-index.html",
    devServer: {
      framework: "vue",
      bundler: "vite",
    },
  },
});
