import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { passwordStrengthError } from "@/lib/passwordStrength";

export function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** CSRF defence for cookie-less JSON endpoints: browsers always send Origin on cross-site POSTs. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function clientIp(req: Request): string {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

/** Origin check + per-IP rate limit. Returns an error response, or null to proceed. */
export async function guard(req: Request, bucket: string, max: number, windowSecs = 3600) {
  if (!sameOrigin(req)) return json({ error: "Invalid request origin." }, 403);
  const { data, error } = await supabaseAdmin().rpc("auth_rate_hit", {
    p_key: `${bucket}:${clientIp(req)}`,
    p_window_secs: windowSecs,
    p_max: max,
  });
  // Fail closed: if the limiter itself is unavailable (e.g. migration
  // not applied), refuse rather than run unthrottled OTP endpoints.
  if (error || data === null || data === undefined) {
    console.error("auth_rate_hit failed", error?.message);
    return json({ error: "Service temporarily unavailable. Please try again." }, 503);
  }
  if (data === false) return json({ error: "Too many requests. Please try again later." }, 429);
  return null;
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const b = await req.json();
    return b && typeof b === "object" ? (b as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function parseEmail(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const e = v.trim().toLowerCase();
  return e.length <= 254 && EMAIL_RE.test(e) ? e : null;
}

export function parseCode(v: unknown): string | null {
  return typeof v === "string" && /^\d{6}$/.test(v) ? v : null;
}

/** Existing strength rule plus bcrypt's 72-byte ceiling. */
export function passwordError(v: unknown): string | null {
  if (typeof v !== "string") return "Password is required.";
  if (Buffer.byteLength(v) > 72) return "Password must be at most 72 characters.";
  return passwordStrengthError(v);
}

/**
 * Looks up an app user by email. `confirmed` is whether the underlying
 * auth account has a verified email (a leftover from the old
 * confirm-by-link flow may exist unconfirmed).
 */
export async function findUserByEmail(email: string) {
  const admin = supabaseAdmin();
  const { data: row } = await admin.from("users").select("id").eq("email", email).maybeSingle();
  if (!row) return null;
  const { data } = await admin.auth.admin.getUserById(row.id);
  return { id: row.id as string, confirmed: !!data?.user?.email_confirmed_at };
}

export const GENERIC_CODE_ERROR = "That code is invalid or has expired. Request a new one.";
