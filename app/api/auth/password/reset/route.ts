import { supabaseAdmin } from "@/lib/supabase/server";
import { findUserByEmail, guard, json, parseEmail, passwordError, readBody } from "@/lib/auth/http";
import { hashResetToken } from "@/lib/auth/crypto";

// POST /api/auth/password/reset { email, resetToken, newPassword }
// Refuses unless the single-use grant from /verify-otp is valid.
export async function POST(req: Request) {
  const blocked = await guard(req, "reset-final", 30);
  if (blocked) return blocked;

  const body = await readBody(req);
  const email = parseEmail(body.email);
  const token = typeof body.resetToken === "string" ? body.resetToken : "";
  if (!email || !token || token.length > 128) {
    return json({ error: "Your reset session has expired. Please start again." }, 400);
  }
  const pwErr = passwordError(body.newPassword);
  if (pwErr) return json({ error: pwErr }, 400);

  const admin = supabaseAdmin();
  // Atomic single-use consume - a replayed or forged token matches nothing.
  const { data: ok } = await admin.rpc("auth_reset_consume", {
    p_email: email,
    p_grant_hash: hashResetToken(email, token),
  });
  const expired = json({ error: "Your reset session has expired. Please start again." }, 400);
  if (ok !== true) return expired;

  const user = await findUserByEmail(email);
  if (!user) return expired;

  // The OTP proved mailbox ownership, so also mark the email confirmed.
  const { error } = await admin.auth.admin.updateUserById(user.id, {
    password: body.newPassword as string,
    email_confirm: true,
  });
  if (error) return json({ error: "We couldn't update your password. Please start again." }, 400);

  // A user-chosen password replaces any admin-issued temporary one.
  await admin.from("users").update({ force_password_change: false }).eq("id", user.id);
  await admin.from("auth_otps").delete().eq("email", email).eq("purpose", "reset");

  return json({ ok: true });
}
