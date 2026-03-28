import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "btc_session";
export const SESSION_MAX_AGE_SEC = 604800; // 7 days

function encoder() {
  return new TextEncoder();
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder().encode(message));
  return Array.from(new Uint8Array(sig), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) {
    out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return out === 0;
}

/** ミドルウェア・API 共通: Cookie 値の検証（Edge / Node 両対応 Web Crypto） */
export async function verifySessionToken(
  secret: string,
  cookieValue: string | undefined,
): Promise<boolean> {
  if (!cookieValue || !secret) return false;
  const parts = cookieValue.split(".");
  if (parts.length !== 2) return false;
  const [expStr, sigHex] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= 0) return false;
  const now = Math.floor(Date.now() / 1000);
  if (now > exp) return false;
  const expected = await hmacSha256Hex(secret, String(exp));
  return timingSafeEqual(expected, sigHex);
}

export async function createSessionToken(secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC;
  const sig = await hmacSha256Hex(secret, String(exp));
  return `${exp}.${sig}`;
}

export function isSecureCookie(): boolean {
  return (
    process.env.NODE_ENV === "production" || process.env.VERCEL === "1"
  );
}

export function sessionCookieBase() {
  return {
    httpOnly: true as const,
    sameSite: "lax" as const,
    path: "/",
    secure: isSecureCookie(),
  };
}

/** Route Handler 内: Cookie からセッション検証 */
export async function isAuthenticatedRequest(): Promise<boolean> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return false;
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(secret, raw);
}
