// Process A, the agent's own process: get two tokens, use both, then "leak" them to a file.
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { need } from "./oneclaw.js";
import { mint, mask, newKey, readSecret, show, type Stolen } from "./tokens.js";

const apiKey = need("ONECLAW_AGENT_API_KEY", "ocv_");
const vaultId = need("ONECLAW_VAULT_ID");
const proofKey = newKey(); // the private half never leaves this process

const bearer = await mint(apiKey);
const dpop = await mint(apiKey, await proofKey);
console.log(`[A pid ${process.pid}] plain bearer token: ${mask(bearer)}`);
console.log(`[A pid ${process.pid}] DPoP-bound token:   ${mask(dpop)}`);
console.log(`[A] bearer read:           ${show(await readSecret(vaultId, bearer))}`);
console.log(`[A] DPoP read + own proof: ${show(await readSecret(vaultId, dpop, await proofKey))}`);

const file = join(tmpdir(), "dpop-replay.tokens");
writeFileSync(file, JSON.stringify({ vaultId, bearer, dpop } satisfies Stolen), { mode: 0o600 });
console.log(`[A] leaked both tokens to ${file} (the private DPoP key stays in A's memory)`);
