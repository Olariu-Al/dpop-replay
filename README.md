# dpop-replay

What happens when an AI agent's access token leaks? This demo steals two [1Claw](https://1claw.co) agent tokens from one process and replays them from another. The plain bearer token still reads the secret. The DPoP-bound token gets `401`, because the private key that signs each request never left the first process.

## How 1Claw is used

| Feature | File | 1Claw endpoint or tool |
|---|---|---|
| Agent key exchanged for a plain bearer token | `src/tokens.ts` `mint()` | `POST /v1/auth/agent-token` |
| The same key exchanged for a DPoP-bound token (RFC 9449: `dpop_jwk` + signed `DPoP` proof) | `src/tokens.ts` `mint()` | `POST /v1/auth/agent-token`, `DPoPManager` from `@1claw/sdk` |
| The secret read just in time, with a fresh proof per request; only its length is printed | `src/tokens.ts` `readSecret()` | `GET /v1/vaults/:id/secrets/*path` |
| A **read-only** agent: one `read` policy on its vault, pinned to it with `vault_ids` | (set up in the dashboard) | path policies |
| The harmless demo secret, stored with the human key | `scripts/setup.ts` | `PUT /v1/vaults/:id/secrets/*path` |

The agent here is read-only on purpose: a leaked token can at worst read, never write or delete.

## Demo

![npm run demo: process A gets two tokens and leaks them, process B replays them: bearer reads the secret, DPoP-bound gets 401](docs/demo.gif)

Output of a real run. Tokens are shown as the first 6 characters and a length only.

| Replayed from process B | Result |
|---|---|
| plain bearer token | `200`, secret read |
| DPoP-bound token, no proof | `401 DPoP proof required for this token` |
| DPoP-bound token, proof signed with B's own new key | `401 DPoP proof verification failed` |

## Run it

Node 22+, a 1Claw account, an agent with `read` on `dpop-replay/**` (or on the whole vault).

```bash
npm install
cp .env.example .env     # fill in: human key (setup only), vault ID, agent key
npm run setup            # stores dpop-replay/demo, a harmless note
npm run demo             # process A (steal), then process B (replay); B deletes the token file
```

`npm test` runs the mocked tests (no network). `npm run smoke` runs the same story once against the live API.

## Using DPoP in your own agent

```ts
import { createClient } from "@1claw/sdk";
const client = createClient({ baseUrl: "https://api.1claw.co", apiKey: process.env.ONECLAW_AGENT_API_KEY, dpop: true });
```

The SDK makes a P-256 key in memory, binds every token to it and signs a proof for each request. Note that the token response still says `token_type: "Bearer"`; the binding is the `cnf` claim inside the JWT.

## License

MIT
