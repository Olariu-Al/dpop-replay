// Human-run, once: store the harmless demo secret. The agent (read-only, set up elsewhere) is not changed.
import { client, must, need, SECRET } from "../src/oneclaw.js";

const human = client(need("ONECLAW_API_KEY", "1ck_"));
must("store secret", await human.secrets.set(need("ONECLAW_VAULT_ID"), SECRET, "demo value, not a real secret", { type: "note" }));
console.log(`stored ${SECRET}`);
