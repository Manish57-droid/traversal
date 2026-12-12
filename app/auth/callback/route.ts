import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server-client";
import { supabaseAdmin } from "@/lib/supabase/server";
import { INTENT_COOKIE, readIntent } from "@/lib/auth/crypto";

// Google OAuth return point (PKCE). Exchanges the code for a session,
// then handles first-time Google accounts. The post-login destination is
// always /dashboard (which routes by the role stored in `users`), so
// there is no user-controlled redirect target to abuse.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const fail = (reason: string, page = "/sign-in") =>
    NextResponse.redirect(new URL(`${page}?error=${reason}`, url.origin));

  const code = url.searchParams.get("code");
  if (!code) return fail("oauth_failed");

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return fail("oauth_failed");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email_confirmed_at) {
    await supabase.auth.signOut();
    return fail("oauth_failed");
  }

  const cookieStore = await cookies();
  const intent = readIntent(cookieStore.get(INTENT_COOKIE)?.value);

  // "Brand-new Google account" = Google is its only identity AND it was
  // created moments ago. A manual account that later links Google also
  // lists the "email" provider, so it is never treated as new - an
  // existing account's role is never touched here.
  const providers: string[] = user.app_metadata?.providers ?? [];
  const isNewGoogleAccount =
    providers.length === 1 &&
    providers[0] === "google" &&
    Date.now() - new Date(user.created_at).getTime() < 2 * 60_000;

  let response: NextResponse;
  if (isNewGoogleAccount && intent?.mode === "signin") {
    // They used "Sign in" but have no account: undo the auto-created one.
    await supabase.auth.signOut();
    await supabaseAdmin().auth.admin.deleteUser(user.id);
    response = fail("no_account", "/sign-up");
  } else {
    if (isNewGoogleAccount && intent?.role === "teacher") {
      // The signup trigger made a student; apply the chosen role, pending
      // admin approval like any teacher. `role = 'student'` guard keeps the
      // admin bootstrap account (and anything else) untouched.
      await supabaseAdmin()
        .from("users")
        .update({ role: "teacher", status: "pending" })
        .eq("id", user.id)
        .eq("role", "student");
    }
    response = NextResponse.redirect(new URL("/dashboard", url.origin));
  }

  response.cookies.delete(INTENT_COOKIE);
  return response;
}
