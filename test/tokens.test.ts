// Mocked: a fake 1Claw that binds a token to the JWK sent at mint time. Never touches the network.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mask, mint, newKey, readSecret } from "../src/tokens.js";

const VAULT = "11111111-1111-4111-8111-111111111111";
const KEY = "ocv" + "_test";
const bound = new Map<string, string>(); // token -> bound JWK x coordinate
let n = 0;

const jwkOf = (proof: string) => JSON.parse(Buffer.from(proof.split(".")[0], "base64url").toString()).jwk.x as string;
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
    const h = (init?.headers ?? {}) as Record<string, string>;
    if (String(url).endsWith("/v1/auth/agent-token")) {
      const body = JSON.parse(String(init?.body));
      if (body.api_key !== KEY) return json(401, { detail: "bad key" });
      const token = `tok${++n}`.padEnd(40, "x");
      if (body.dpop_jwk) {
        assert.equal(jwkOf(h.DPoP), body.dpop_jwk.x, "mint proof signed by the same key");
        bound.set(token, body.dpop_jwk.x);
      }
      return json(200, { access_token: token });
    }
    const token = h.Authorization.replace("Bearer ", "");
    const x = bound.get(token);
    if (x && !h.DPoP) return json(401, { detail: "DPoP proof required for this token" });
    if (x && jwkOf(h.DPoP) !== x) return json(401, { detail: "DPoP key mismatch" });
    return json(200, { value: "secret-value" });
  }) as typeof fetch;
});

test("a plain bearer token works from anywhere", async () => {
  const r = await readSecret(VAULT, await mint(KEY));
  assert.deepEqual([r.status, r.valueLength], [200, 12]);
});

test("a DPoP token works only with a proof from the key it was minted with", async () => {
  const key = await newKey();
  const token = await mint(KEY, key);
  assert.equal((await readSecret(VAULT, token, key)).status, 200);
  assert.equal((await readSecret(VAULT, token)).status, 401);
  assert.equal((await readSecret(VAULT, token, await newKey())).status, 401);
});

test("results and masks never carry the secret or the token", async () => {
  const token = await mint(KEY);
  assert.equal(mask(token), `${token.slice(0, 6)}… (40 chars)`);
  assert.ok(!JSON.stringify(await readSecret(VAULT, token)).includes("secret-value"));
});

test("a 402 stops instead of retrying", async () => {
  globalThis.fetch = (async () => json(402, { detail: "quota" })) as typeof fetch;
  await assert.rejects(mint(KEY), /402/);
});
