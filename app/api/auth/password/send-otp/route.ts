import { guard, json, readBody, parseEmail, findUserByEmail } from "@/lib/auth/http";
import { issueOtp } from "@/lib/auth/issue";
import { sendResetOtpEmail } from "@/lib/auth/email";
import { OTP_COOLDOWN_SECS } from "@/lib/auth/crypto";

// POST /api/auth/password/send-otp { email }
// Same response whether or not the account exists (no enumeration):
// a row + cooldown is created either way, but the email is only sent
// to real accounts.
export async function POST(req: Request) {
  const blocked = await guard(req, "reset-send", 20);
  if (blocked) return blocked;

  const email = parseEmail((await readBody(req)).email);
  if (!email) return json({ error: "Enter a valid email address." }, 400);

  const user = await findUserByEmail(email);
  const failure = await issueOtp(email, "reset", {}, async (code) => {
    if (user) await sendResetOtpEmail(email, code);
  });
  if (failure) return failure;

  return json({ ok: true, cooldown: OTP_COOLDOWN_SECS });
}
