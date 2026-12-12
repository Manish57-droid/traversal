import { INTENT_COOKIE, signIntent } from "@/lib/auth/crypto";
import { guard, json, readBody } from "@/lib/auth/http";

// POST /api/auth/oauth-intent { mode, role }
// Records, in a signed short-lived httpOnly cookie, which page/role the
// user started Google auth from. /auth/callback reads it ONLY to decide
// how to treat a brand-new account - it can never change an existing
// account's role, and a teacher still needs admin approval.
export async function POST(req: Request) {
  const blocked = await guard(req, "oauth-intent", 60);
  if (blocked) return blocked;

  const body = await readBody(req);
  const mode = body.mode === "signup" ? "signup" : "signin";
  const role = body.role === "teacher" ? "teacher" : "student";

  const res = json({ ok: true });
  res.cookies.set(INTENT_COOKIE, signIntent({ mode, role }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return res;
}
