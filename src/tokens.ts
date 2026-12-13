import { DPoPManager } from "@1claw/sdk";
import { API, SECRET } from "./oneclaw.js";

export type Stolen = { vaultId: string; bearer: string; dpop: string };

/** Trade the agent key for a JWT. With a DPoPManager, the JWT is bound to that manager's private key. */
export async function mint(apiKey: string, dpop?: DPoPManager): Promise<string> {
  const url = `${API}/v1/auth/agent-token`;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const body: Record<string, unknown> = { api_key: apiKey };
  if (dpop) {
    headers.DPoP = await dpop.generateProof("POST", url);
    body.dpop_jwk = dpop.getPublicJwk();
  }
  const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
  const out = (await res.json().catch(() => ({}))) as { access_token?: string; detail?: string };
  if (res.status === 402) throw new Error("402 quota or payment: stop, do not retry");
  if (!res.ok || !out.access_token) throw new Error(`token exchange failed (${res.status}): ${out.detail}`);
  return out.access_token;
}

/** Read the demo secret with a token (and a proof, if a key is given). Returns the status, never the value. */
export async function readSecret(vaultId: string, token: string, dpop?: DPoPManager) {
  const url = `${API}/v1/vaults/${vaultId}/secrets/${SECRET}`;
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (dpop) headers.DPoP = await dpop.generateProof("GET", url);
  const res = await fetch(url, { headers });
  const out = (await res.json().catch(() => ({}))) as { value?: string; detail?: string };
  if (res.status === 402) throw new Error("402 quota or payment: stop, do not retry");
  return { status: res.status, valueLength: out.value?.length, detail: out.detail };
}

export async function newKey() {
  const key = new DPoPManager();
  await key.init();
  return key;
}

/** First 6 characters, then the length: enough to recognise a token, never enough to use it. */
export const mask = (token: string) => `${token.slice(0, 6)}… (${token.length} chars)`;

export const show = (r: Awaited<ReturnType<typeof readSecret>>) =>
  r.status === 200 ? `200 OK, read a ${r.valueLength}-char secret` : `${r.status} ${r.detail ?? ""}`.trim();
