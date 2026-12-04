import { parse, isLosslessNumber } from "lossless-json";

// Ontech publishes two incompatible examples: Python's spaced JSON with float
// preservation, and JavaScript's compact JSON. Verify both signed representations;
// never accept an unsigned payload or a signature over different field values.
function pythonJSON(value: unknown): string {
  if (isLosslessNumber(value)) {
    const n = Number(value.value);
    if (!Number.isFinite(n)) throw new Error("Invalid number");
    return /[.eE]/.test(value.value) && Number.isInteger(n) ? `${n}.0` : String(n);
  }
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value).replace(/[\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
  if (typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return `[${value.map(pythonJSON).join(", ")}]`;
  if (typeof value === "object") return `{${Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, v]) => `${pythonJSON(k)}: ${pythonJSON(v)}`).join(", ")}}`;
  throw new Error("Invalid payload");
}
export function signingRepresentations(raw: string) {
  const payload: unknown = JSON.parse(raw);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Invalid payload");
  return [pythonJSON(parse(raw)), JSON.stringify(payload, Object.keys(payload).sort())];
}
export async function validOntechSignature(raw: string, signature: string, secret: string) {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const bytes = Uint8Array.from(signature.match(/../g) ?? [], (v) => parseInt(v, 16));
  for (const representation of signingRepresentations(raw)) if (await crypto.subtle.verify("HMAC", key, bytes, new TextEncoder().encode(representation))) return true;
  return false;
}