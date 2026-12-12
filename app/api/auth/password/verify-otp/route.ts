import { supabaseAdmin } from "@/lib/supabase/server";
import { GENERIC_CODE_ERROR, guard, json, parseCode, parseEmail, readBody } from "@/lib/auth/http";
import { RESET_GRANT_TTL_SECS, generateResetToken, hashOtp, hashResetToken } from "@/lib/auth/crypto";

// POST /api/auth/password/verify-otp { email, code } -> { resetToken }
// The token is the server-validated authorization for the final step:
// random, stored only as an HMAC, single use, expires in 10 minutes.
export async function POST(req: Request) {
  const blocked = await guard(req, "reset-verify", 40);
  if (blocked) return blocked;

  const body = await readBody(req);
  const email = parseEmail(body.email);
  const code = parseCode(body.code);
  if (!email || !code) return json({ error: GENERIC_CODE_ERROR }, 400);

  const token = generateResetToken();
  const { data, error } = await supabaseAdmin().rpc("auth_otp_verify", {
    p_email: email,
    p_purpose: "reset",
    p_hash: hashOtp("reset", email, code),
    p_grant_hash: hashResetToken(email, token),
    p_grant_ttl_secs: RESET_GRANT_TTL_SECS,
  });
  if (error || !data) return json({ error: "Something went wrong. Please try again." }, 500);
  if (data.status !== "ok") return json({ error: GENERIC_CODE_ERROR }, 400);

  return json({ ok: true, resetToken: token });
}
