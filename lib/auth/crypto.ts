import { createHmac, randomBytes, randomInt, timingSafeEqual } from "crypto";

// Server-only helpers for OTPs, reset grants and the OAuth intent cookie.

export const OTP_TTL_SECS = 5 * 60;
export const OTP_COOLDOWN_SECS = 60;
export const OTP_HOURLY_MAX = 5;
export const RESET_GRANT_TTL_SECS = 10 * 60;

function secret(): string {
  const s = process.env.AUTH_OTP_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s) throw new Error("Missing AUTH_OTP_SECRET (or SUPABASE_SERVICE_ROLE_KEY).");
  return s;
}

function hmac(data: string): string {
  return createHmac("sha256", secret()).update(data).digest("hex");
}

/** Cryptographically secure 6-digit code (uniform, zero-padded). */
export function generateOtp(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

/** HMAC (not a bare hash): a leaked DB row can't be brute-forced offline without the server secret. */
export function hashOtp(purpose: string, email: string, code: string): string {
  return hmac(`otp:${purpose}:${email}:${code}`);
}

export function generateResetToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashResetToken(email: string, token: string): string {
  return hmac(`grant:${email}:${token}`);
}

// ---- OAuth intent cookie (which role / mode the user chose before Google) ----
export const INTENT_COOKIE = "tv_oauth_intent";
export type OAuthIntent = { mode: "signin" | "signup"; role: "student" | "teacher" };

export function signIntent(intent: OAuthIntent): string {
  const body = Buffer.from(JSON.stringify({ ...intent, exp: Date.now() + 10 * 60_000 })).toString("base64url");
  return `${body}.${hmac(`intent:${body}`)}`;
}

export function readIntent(value: string | undefined): OAuthIntent | null {
  if (!value) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;
  const expected = hmac(`intent:${body}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString());
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    if (parsed.mode !== "signin" && parsed.mode !== "signup") return null;
    if (parsed.role !== "student" && parsed.role !== "teacher") return null;
    return { mode: parsed.mode, role: parsed.role };
  } catch {
    return null;
  }
}
