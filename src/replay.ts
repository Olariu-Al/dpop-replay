// Process B, the attacker: no agent key, no DPoP private key, only the leaked tokens.
import { readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { newKey, readSecret, show, type Stolen } from "./tokens.js";

const file = process.argv[2] ?? join(tmpdir(), "dpop-replay.tokens");
const stolen = JSON.parse(readFileSync(file, "utf8")) as Stolen;
try {
  console.log(`[B pid ${process.pid}] replaying the stolen tokens`);
  console.log(`[B] stolen bearer token:            ${show(await readSecret(stolen.vaultId, stolen.bearer))}`);
  console.log(`[B] stolen DPoP token, no proof:    ${show(await readSecret(stolen.vaultId, stolen.dpop))}`);
  console.log(`[B] stolen DPoP token, forged proof: ${show(await readSecret(stolen.vaultId, stolen.dpop, await newKey()))}`);
} finally {
  rmSync(file, { force: true });
  console.log(`[B] deleted ${file}`);
}
