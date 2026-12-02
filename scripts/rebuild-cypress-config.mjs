// Re-creates the Hedera test accounts used by the Cypress e2e tests.
//
// Every account gets brand new key material, so no key (or mnemonic phrase, or
// keystore) is ever shared with accounts left over from earlier runs:
//   - KEY_PRIVATE_KEY / KEY_PUBLIC_KEY: a new ED25519 key pair
//   - tests/cypress/fixtures/Keystore: a new key, encrypted with KEYSTORE_PASSWORD
//   - MNEMONIC*_PHRASE: new phrases (12, 24 and 24 with a password, and the
//     legacy 22 and 24 word formats)
// The passwords already in .cypress.config.ts are kept. One funded account is
// created for each, and the config is rewritten with the new account IDs.
// Testnet is reset regularly, which leaves the old IDs pointing at accounts
// that no longer exist or have another key.
//
// Usage (needs a .env file, see .env.sample):
//   npm run test:e2e:accounts                 create accounts, rewrite the config
//   npm run test:e2e:accounts -- --dry-run    check the setup, create nothing
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  AccountCreateTransaction,
  AccountId,
  Client,
  Hbar,
  Mnemonic,
  PrivateKey,
} from "@hiero-ledger/sdk";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// The config is not committed (it holds the keys and phrases of the test
// accounts), cypress.config.sample.ts is the template it is created from
const configPath = resolve(root, ".cypress.config.ts");
const samplePath = resolve(root, "cypress.config.sample.ts");
const keystorePath = resolve(root, "tests/cypress/fixtures/Keystore");

const dryRun = process.argv.includes("--dry-run");

// Values in the config that are no longer used by the tests
const OBSOLETE = ["CREATE_ACCOUNT_KEY", "FILE_DL_ID"];

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

// --- reading and writing the config -----------------------------------------

function findExposeBlock(source) {
  const start = source.search(/^\s*expose:\s*\{/m);
  if (start < 0) fail("no `expose: { ... }` block found in the Cypress config");

  const open = source.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}" && --depth === 0) {
      return { start: open, end: i + 1 };
    }
  }

  return fail("unterminated `expose` block in the Cypress config");
}

function readExpose(source) {
  const { start, end } = findExposeBlock(source);

  try {
    return JSON.parse(source.slice(start, end));
  } catch (error) {
    return fail(
      `the \`expose\` block must be plain JSON (quoted keys and values, no trailing commas): ${error.message}`
    );
  }
}

function writeExpose(source, values) {
  const { start, end } = findExposeBlock(source);
  const body = Object.entries(values)
    .map(([key, value]) => `      ${JSON.stringify(key)}: ${JSON.stringify(value)}`)
    .join(",\n");

  return `${source.slice(0, start)}{\n${body}\n    }${source.slice(end)}`;
}

// --- generating key material ------------------------------------------------

// The legacy (22 word) word list is not exported by the SDK, so it is read from
// the SDK's own cryptography package
async function legacyWordList() {
  const url = new URL(
    "../../cryptography/src/words/legacy.js",
    import.meta.resolve("@hiero-ledger/sdk")
  );

  return (await import(url.href)).default;
}

// The inverse of the SDK's legacy1 decoding: 32 seed bytes and a CRC-8 checksum
// byte are encoded as 22 words of a 4096 word list
function crc8(data) {
  let crc = 0xff;

  // As in the SDK, the last byte is not part of the checksum
  for (let i = 0; i < data.length - 1; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ ((crc & 1) === 0 ? 0 : 0xb2);
    }
  }

  return crc ^ 0xff;
}

async function generateLegacy22Words() {
  const wordList = await legacyWordList();
  const seed = randomBytes(32);
  const checksum = crc8(seed);

  let value = 0n;
  for (const byte of seed) value = (value << 8n) | BigInt(byte ^ checksum);
  value = (value << 8n) | BigInt(checksum);

  const words = [];
  for (let i = 0; i < 22; i++) {
    words.unshift(wordList[Number(value % BigInt(wordList.length))]);
    value /= BigInt(wordList.length);
  }

  return words;
}

const wordsOf = (mnemonic) => mnemonic.toString().split(" ");

// How the wallet (src/domain/wallet/software-mnemonic.ts) derives the key that
// owns the account. It tries a list of variants, the account only has to match
// one of them
const rootDeriveZero = async (mnemonic, password) =>
  (await mnemonic.toPrivateKey(password)).derive(0);
const legacyRoot = (mnemonic) => mnemonic.toLegacyPrivateKey();

const ACCOUNTS = [
  {
    id: "KEY_ACCOUNT_ID",
    name: "private key",
    async generate() {
      const privateKey = PrivateKey.generateED25519();

      return {
        privateKey,
        exposed: {
          KEY_PRIVATE_KEY: privateKey.toStringDer(),
          KEY_PUBLIC_KEY: privateKey.publicKey.toStringDer(),
        },
      };
    },
  },
  {
    id: "KEYSTORE_ACCOUNT_ID",
    name: "keystore file",
    async generate(exposed) {
      const privateKey = PrivateKey.generateED25519();
      const keystore = await privateKey.toKeystore(exposed.KEYSTORE_PASSWORD);

      // Make sure the file will open with the password
      const reopened = await PrivateKey.fromKeystore(
        keystore,
        exposed.KEYSTORE_PASSWORD
      );
      if (reopened.toStringDer() !== privateKey.toStringDer()) {
        throw new Error("the generated keystore does not open");
      }

      return { privateKey, keystore, exposed: {} };
    },
  },
  {
    id: "MNEMONIC24_ACCOUNT_ID",
    name: "24 word mnemonic",
    async generate() {
      const mnemonic = await Mnemonic.generate();

      return {
        privateKey: await rootDeriveZero(mnemonic, ""),
        exposed: { MNEMONIC24_PHRASE: wordsOf(mnemonic).join(",") },
      };
    },
  },
  {
    id: "MNEMONIC24P_ACCOUNT_ID",
    name: "24 word mnemonic with password",
    async generate(exposed) {
      const mnemonic = await Mnemonic.generate();

      return {
        privateKey: await rootDeriveZero(mnemonic, exposed.MNEMONIC24P_PASSWORD),
        exposed: { MNEMONIC24P_PHRASE: wordsOf(mnemonic).join(",") },
      };
    },
  },
  {
    id: "MNEMONIC22L_ACCOUNT_ID",
    name: "22 word legacy mnemonic",
    async generate() {
      // fromWords checks the words and the checksum
      const mnemonic = await Mnemonic.fromWords(await generateLegacy22Words());

      return {
        privateKey: await legacyRoot(mnemonic),
        exposed: { MNEMONIC22L_PHRASE: wordsOf(mnemonic).join(",") },
      };
    },
  },
  {
    id: "MNEMONIC24L_ACCOUNT_ID",
    name: "24 word legacy mnemonic",
    async generate() {
      // Legacy (retired mobile app) phrases are 24 BIP-39 words that the wallet
      // also tries with the legacy key derivation
      const mnemonic = await Mnemonic.generate();

      return {
        privateKey: await legacyRoot(mnemonic),
        exposed: { MNEMONIC24L_PHRASE: wordsOf(mnemonic).join(",") },
      };
    },
  },
  {
    id: "MNEMONIC12_ACCOUNT_ID",
    name: "12 word mnemonic",
    async generate() {
      const mnemonic = await Mnemonic.generate12();

      return {
        privateKey: await rootDeriveZero(mnemonic, ""),
        exposed: { MNEMONIC12_PHRASE: wordsOf(mnemonic).join(",") },
      };
    },
  },
];

// --- main -------------------------------------------------------------------

const { OPERATOR_ID, OPERATOR_KEY, NETWORK = "testnet" } = process.env;
const initialBalance = Number(process.env.INITIAL_BALANCE_HBAR ?? 1);
// The private key account is the operator of the specs that create tokens and
// accounts, which need far more than 1 hbar (a transaction is refused up front
// when the balance is below its maximum fee)
const keyAccountBalance = Number(process.env.KEY_ACCOUNT_BALANCE_HBAR ?? 1000);

if (!dryRun && (!OPERATOR_ID || !OPERATOR_KEY)) {
  fail(
    "OPERATOR_ID and OPERATOR_KEY must be set, copy .env.sample to .env and fill it in"
  );
}

if (!["testnet", "previewnet"].includes(NETWORK)) {
  fail(`NETWORK must be testnet or previewnet, not "${NETWORK}"`);
}

if (!(initialBalance > 0)) fail("INITIAL_BALANCE_HBAR must be a positive number");
if (!(keyAccountBalance > 0)) {
  fail("KEY_ACCOUNT_BALANCE_HBAR must be a positive number");
}

const balanceFor = (account) =>
  account.id === "KEY_ACCOUNT_ID" ? keyAccountBalance : initialBalance;

// Without a .cypress.config.ts the template is used, minus its header comment
const source = existsSync(configPath)
  ? readFileSync(configPath, "utf8")
  : readFileSync(samplePath, "utf8").replace(/^(\/\/.*\n)+/, "");
const exposed = readExpose(source);

const missing = ["KEYSTORE_PASSWORD", "MNEMONIC24P_PASSWORD"].filter(
  (name) => !exposed[name]
);
if (missing.length > 0) {
  fail(`the config is missing ${missing.join(", ")}`);
}

console.log(
  `${dryRun ? "Dry run: " : ""}network ${NETWORK}, ${ACCOUNTS.length} accounts: ${keyAccountBalance} hbar for the private key account, ${initialBalance} hbar for each of the others\n`
);

// Generate everything before spending anything
const generated = new Map();
for (const account of ACCOUNTS) {
  try {
    generated.set(account.id, await account.generate(exposed));
  } catch (error) {
    fail(`${account.id} (${account.name}): ${error.message}`);
  }
}

if (dryRun) {
  for (const account of ACCOUNTS) {
    const { privateKey } = generated.get(account.id);
    console.log(`${account.id.padEnd(24)} ${privateKey.publicKey.toStringDer()}`);
  }
  console.log("\nNothing created, nothing changed");
  process.exit(0);
}

const client = Client.forName(NETWORK).setOperator(
  AccountId.fromString(OPERATOR_ID),
  PrivateKey.fromString(OPERATOR_KEY)
);

const created = {};
try {
  for (const account of ACCOUNTS) {
    const { privateKey } = generated.get(account.id);
    const response = await new AccountCreateTransaction()
      .setKeyWithoutAlias(privateKey.publicKey)
      .setInitialBalance(new Hbar(balanceFor(account)))
      .execute(client);
    const receipt = await response.getReceipt(client);

    created[account.id] = receipt.accountId.toString();
    console.log(`${account.id.padEnd(24)} ${created[account.id]}`);
  }
} catch (error) {
  console.error(`\nFailed: ${error.message}`);
  if (Object.keys(created).length > 0) {
    console.error(
      "Accounts created before the failure (nothing was changed, the keys were not saved):"
    );
    console.error(JSON.stringify(created, null, 2));
  }
  process.exit(1);
} finally {
  client.close();
}

const values = {};
for (const [key, value] of Object.entries(exposed)) {
  if (!OBSOLETE.includes(key)) values[key] = created[key] ?? value;
}
for (const account of ACCOUNTS) {
  Object.assign(values, generated.get(account.id).exposed);
}

writeFileSync(configPath, writeExpose(source, values));
console.log("\n.cypress.config.ts updated");

const { keystore } = generated.get("KEYSTORE_ACCOUNT_ID");
writeFileSync(keystorePath, keystore);
console.log("tests/cypress/fixtures/Keystore updated");
