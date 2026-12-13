import { createClient, type OneclawResponse } from "@1claw/sdk";

export const API = "https://api.1claw.co";
export const SECRET = "dpop-replay/demo"; // harmless note the stolen tokens go after

export function need(name: string, prefix = ""): string {
  const value = process.env[name];
  if (!value || !value.startsWith(prefix)) throw new Error(`Set ${name}${prefix && ` (${prefix}...)`} in .env`);
  return value;
}

export const client = (apiKey: string) => createClient({ baseUrl: API, apiKey });

export function must<T>(label: string, res: OneclawResponse<T>): T {
  if (res.error) {
    const hint = res.meta?.status === 402 ? " (quota or payment: stop, do not retry)" : "";
    throw new Error(`${label} failed (${res.meta?.status})${hint}: ${res.error.detail ?? res.error.message}`);
  }
  return res.data as T;
}
