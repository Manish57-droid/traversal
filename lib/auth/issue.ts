import { supabaseAdmin } from "@/lib/supabase/server";
import {
  OTP_COOLDOWN_SECS,
  OTP_HOURLY_MAX,
  OTP_TTL_SECS,
  generateOtp,
  hashOtp,
} from "./crypto";
import { json } from "./http";

export type Purpose = "signup" | "reset";

/**
 * Issues an OTP row atomically (cooldown + hourly cap enforced in SQL),
 * then runs `deliver(code)`. Returns an error Response for cooldown /
 * limit / delivery failure, or null on success. On delivery failure the
 * cooldown is released so the user can retry immediately.
 */
export async function issueOtp(
  email: string,
  purpose: Purpose,
  meta: { fullName?: string; role?: string },
  deliver: (code: string) => Promise<void>
) {
  const admin = supabaseAdmin();
  const code = generateOtp();
  const { data, error } = await admin.rpc("auth_otp_issue", {
    p_email: email,
    p_purpose: purpose,
    p_hash: hashOtp(purpose, email, code),
    p_full_name: meta.fullName ?? null,
    p_role: meta.role ?? null,
    p_ttl_secs: OTP_TTL_SECS,
    p_cooldown_secs: OTP_COOLDOWN_SECS,
    p_hourly_max: OTP_HOURLY_MAX,
  });
  if (error || !data) return json({ error: "Something went wrong. Please try again." }, 500);

  if (data.status === "cooldown" || data.status === "limited") {
    const retryAfter = Number(data.retry_after) || OTP_COOLDOWN_SECS;
    return json(
      {
        error:
          data.status === "cooldown"
            ? `Please wait ${retryAfter}s before requesting another code.`
            : "Too many codes requested. Please try again later.",
        retryAfter,
      },
      429
    );
  }

  try {
    await deliver(code);
  } catch (e) {
    // Diagnosable without PII: purpose + Resend's status/code/message only.
    const err = e as { message?: string; status?: number; code?: string };
    console.error(
      `[auth] ${purpose} OTP email failed: status=${err.status ?? "n/a"} code=${err.code ?? "n/a"} message=${err.message ?? "unknown"}`
    );
    await admin
      .from("auth_otps")
      .update({ last_sent_at: new Date(0).toISOString() })
      .eq("email", email)
      .eq("purpose", purpose);
    return json({ error: "We couldn't send the email. Please try again." }, 502);
  }
  return null;
}
