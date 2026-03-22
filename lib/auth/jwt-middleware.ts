/**
 * HS256 JWT verify using Web Crypto (Edge-safe). Matches tokens from `SignJWT` + HS256 in session.ts.
 */
function base64UrlToBytes(input: string): Uint8Array {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = (4 - (base64.length % 4)) % 4;
  const padded = base64 + "=".repeat(pad);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export async function verifySessionJwtEdge(token: string, secret: string): Promise<boolean> {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [h64, p64, s64] = parts;

  let header: { alg?: string };
  let payload: { exp?: number; sub?: unknown; email?: unknown };
  try {
    header = JSON.parse(new TextDecoder().decode(base64UrlToBytes(h64))) as { alg?: string };
    payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(p64))) as {
      exp?: number;
      sub?: unknown;
      email?: unknown;
    };
  } catch {
    return false;
  }

  if (header.alg !== "HS256") return false;
  if (typeof payload.sub !== "string" || typeof payload.email !== "string") return false;
  if (typeof payload.exp === "number" && payload.exp < Date.now() / 1000) return false;

  const data = new TextEncoder().encode(`${h64}.${p64}`);
  const sig = base64UrlToBytes(s64);

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );

  return crypto.subtle.verify("HMAC", key, sig, data);
}
