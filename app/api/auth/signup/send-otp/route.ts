import { guard, json, readBody, parseEmail, passwordError, findUserByEmail } from "@/lib/auth/http";
import { issueOtp } from "@/lib/auth/issue";
import { sendAlreadyRegisteredEmail, sendSignupOtpEmail } from "@/lib/auth/email";
import { OTP_COOLDOWN_SECS } from "@/lib/auth/crypto";

// POST /api/auth/signup/send-otp { fullName, email, password, role }
// Validates, then emails a 6-digit code. NO account is created here, and
// the password is NOT stored (the client re-sends it at verify time).
// Always answers the same way whether or not the email is registered:
// existing accounts get a "you already have an account" email instead of a code.
export async function POST(req: Request) {
  const blocked = await guard(req, "signup-send", 20);
  if (blocked) return blocked;

  const body = await readBody(req);
  const email = parseEmail(body.email);
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const role = body.role === "teacher" ? "teacher" : body.role === "student" ? "student" : null;

  if (!email) return json({ error: "Enter a valid email address." }, 400);
  if (fullName.length < 2 || fullName.length > 100) return json({ error: "Enter your full name." }, 400);
  if (!role) return json({ error: "Choose Student or Teacher." }, 400);
  const pwErr = passwordError(body.password);
  if (pwErr) return json({ error: pwErr }, 400);

  const existing = await findUserByEmail(email);
  const alreadyRegistered = !!existing?.confirmed;

  const failure = await issueOtp(email, "signup", { fullName, role }, (code) =>
    alreadyRegistered ? sendAlreadyRegisteredEmail(email) : sendSignupOtpEmail(email, fullName, code)
  );
  if (failure) return failure;

  return json({ ok: true, cooldown: OTP_COOLDOWN_SECS });
}
