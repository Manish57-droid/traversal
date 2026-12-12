import { supabaseAdmin } from "@/lib/supabase/server";
import {
  GENERIC_CODE_ERROR,
  findUserByEmail,
  guard,
  json,
  parseCode,
  parseEmail,
  passwordError,
  readBody,
} from "@/lib/auth/http";
import { hashOtp } from "@/lib/auth/crypto";

// POST /api/auth/signup/verify { email, code, password }
// The ONLY place a manually registered account is created - after the
// code checks out. Name and role come from the server-side pending row,
// never from this request.
export async function POST(req: Request) {
  const blocked = await guard(req, "signup-verify", 40);
  if (blocked) return blocked;

  const body = await readBody(req);
  const email = parseEmail(body.email);
  const code = parseCode(body.code);
  if (!email || !code) return json({ error: GENERIC_CODE_ERROR }, 400);
  const pwErr = passwordError(body.password);
  if (pwErr) return json({ error: pwErr }, 400);

  const admin = supabaseAdmin();
  const { data, error } = await admin.rpc("auth_otp_verify", {
    p_email: email,
    p_purpose: "signup",
    p_hash: hashOtp("signup", email, code),
    p_grant_hash: null,
    p_grant_ttl_secs: 0,
  });
  if (error || !data) return json({ error: "Something went wrong. Please try again." }, 500);
  if (data.status !== "ok") return json({ error: GENERIC_CODE_ERROR }, 400);

  // Code is now consumed. If a leftover *unconfirmed* account exists
  // (from the old confirm-by-link flow), the verified owner of this
  // mailbox replaces it; a confirmed account means this was an
  // "already registered" attempt - fail generically.
  const existing = await findUserByEmail(email);
  if (existing) {
    if (existing.confirmed) return json({ error: GENERIC_CODE_ERROR }, 400);
    await admin.auth.admin.deleteUser(existing.id);
  }

  const { error: createError } = await admin.auth.admin.createUser({
    email,
    password: body.password as string,
    email_confirm: true,
    user_metadata: {
      full_name: data.full_name,
      requested_role: data.requested_role === "teacher" ? "teacher" : "student",
    },
  });
  if (createError) return json({ error: "We couldn't create your account. Please start again." }, 400);

  await admin.from("auth_otps").delete().eq("email", email).eq("purpose", "signup");
  return json({ ok: true });
}
