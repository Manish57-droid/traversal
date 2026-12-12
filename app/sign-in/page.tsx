"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser-client";
import PasswordInput from "@/components/PasswordInput";
import GoogleButton, { OrDivider } from "@/components/auth/GoogleButton";
import { clearApiCache } from "@/lib/swr";

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  );
}

const URL_ERRORS: Record<string, string> = {
  oauth_failed: "Google sign-in didn't complete. Please try again.",
};

// Supabase's messages are mapped to safe, specific ones. "Invalid login
// credentials" deliberately covers both "no such account" and "wrong
// password" so the form can't be used to discover who has an account.
function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("email not confirmed")) return "Please verify your email before signing in.";
  if (m.includes("banned") || m.includes("disabled")) return "This account has been disabled. Contact your admin.";
  if (m.includes("invalid login credentials")) return "Invalid email or password.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Please wait a moment and try again.";
  return "Something went wrong signing you in. Please try again.";
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const accountDeleted = searchParams.get("accountDeleted") === "1";
  const urlError = URL_ERRORS[searchParams.get("error") ?? ""] ?? null;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const supabase = supabaseBrowser();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setSubmitting(false);
      setError(friendlyError(signInError.message));
      return;
    }
    if (!data.user?.email_confirmed_at) {
      await supabase.auth.signOut();
      setSubmitting(false);
      setError("Please verify your email before signing in.");
      return;
    }

    await clearApiCache();
    // /dashboard sends each role to its own home (and pending teachers
    // to the approval screen) - the role comes from the server, not here.
    router.push("/dashboard");
    router.refresh();
  }

  const shownError = error ?? urlError;

  return (
    <main data-circuit="narrow" className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
      <Link href="/" className="text-sm text-fg-muted hover:text-fg">
        ← Back to home
      </Link>

      {accountDeleted && (
        <p className="w-full max-w-sm rounded-lg border border-success/40 bg-success/10 px-4 py-2 text-center text-xs text-success">
          Your account has been permanently deleted.
        </p>
      )}

      <form onSubmit={handleSubmit} className="card w-full max-w-sm space-y-4 p-6">
        <p className="font-display text-xl text-fg">Sign in</p>

        <GoogleButton mode="signin" onError={setError} />
        <OrDivider />

        <div>
          <label className="mb-1 block text-xs text-fg-muted" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="block text-xs text-fg-muted" htmlFor="password">Password</label>
            <Link href="/forgot-password" className="text-xs text-fg-subtle hover:text-fg">
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
        </div>

        {shownError && <p role="alert" className="text-sm text-red-400">{shownError}</p>}

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Signing in..." : "Sign in"}
        </button>

        <p className="text-center text-xs text-fg-subtle">
          No account yet?{" "}
          <Link href="/sign-up" className="text-success hover:underline">Create one</Link>
        </p>
      </form>
    </main>
  );
}
