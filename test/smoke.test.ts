// Opt-in, one live run of the whole story: npm run smoke
import { test } from "node:test";
import assert from "node:assert/strict";
import { need } from "../src/oneclaw.js";
import { mint, newKey, readSecret } from "../src/tokens.js";

test("live: bearer replays, DPoP-bound token does not", { skip: process.env.ONECLAW_SMOKE !== "1" }, async () => {
  const apiKey = need("ONECLAW_AGENT_API_KEY", "ocv_");
  const vault = need("ONECLAW_VAULT_ID");
  const key = await newKey();
  const dpop = await mint(apiKey, key);
  assert.equal((await readSecret(vault, await mint(apiKey))).status, 200);
  assert.equal((await readSecret(vault, dpop, key)).status, 200);
  assert.equal((await readSecret(vault, dpop)).status, 401);
  assert.equal((await readSecret(vault, dpop, await newKey())).status, 401);
});
