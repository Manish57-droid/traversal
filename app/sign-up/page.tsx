"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser-client";
import { passwordStrengthError } from "@/lib/passwordStrength";
import PasswordInput from "@/components/PasswordInput";
import OtpInput from "@/components/auth/OtpInput";
import GoogleButton, { OrDivider } from "@/components/auth/GoogleButton";
import { useCountdown } from "@/components/auth/useCountdown";

export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <SignUpFlow />
    </Suspense>
  );
}

async function post(path: string, body: unknown) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data } as { ok: boolean; data: { error?: string; cooldown?: number; retryAfter?: number } };
}

function SignUpFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<"form" | "otp">("form");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [requestedRole, setRequestedRole] = useState<"student" | "teacher">("student");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "no_account"
      ? "No account found for that Google account. Choose a role below to create one."
      : null
  );
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, startCooldown] = useCountdown();

  const strengthError = password ? passwordStrengthError(password) : null;
  const mismatchError = confirmPassword && password !== confirmPassword ? "Passwords do not match." : null;

  async function sendCode() {
    const { ok, data } = await post("/api/auth/signup/send-otp", {
      fullName,
      email,
      password,
      role: requestedRole,
    });
    if (!ok) {
      if (data.retryAfter) startCooldown(data.retryAfter);
      setError(data.error ?? "Something went wrong. Please try again.");
      return false;
    }
    startCooldown(data.cooldown ?? 60);
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (strengthError || mismatchError) {
      setError(strengthError ?? mismatchError);
      return;
    }
    setSubmitting(true);
    const sent = await sendCode();
    setSubmitting(false);
    if (sent) {
      setCode("");
      setStep("otp");
    }
  }

  async function handleResend() {
    setError(null);
    setInfo(null);
    setSubmitting(true);
    const sent = await sendCode();
    setSubmitting(false);
    if (sent) {
      setCode("");
      setInfo("A new code has been sent.");
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6 || submitting) return;
    setError(null);
    setInfo(null);
    setSubmitting(true);

    const { ok, data } = await post("/api/auth/signup/verify", { email, code, password });
    if (!ok) {
      setSubmitting(false);
      setCode("");
      setError(data.error ?? "Verification failed. Please try again.");
      return;
    }

    // Account now exists server-side and is email-verified; sign in with
    // the password just chosen. /dashboard routes by the stored role
    // (teachers land on the approval screen, as before).
    const { error: signInError } = await supabaseBrowser().auth.signInWithPassword({ email, password });
    if (signInError) {
      router.push("/sign-in");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  // Auto-submit when the sixth digit lands.
  useEffect(() => {
    if (step === "otp" && code.length === 6 && !submitting) {
      void handleVerify({ preventDefault() { } } as React.FormEvent);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  if (step === "otp") {
    return (
      <main data-circuit="narrow" className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <button
          type="button"
          onClick={() => {
            setStep("form");
            setError(null);
            setInfo(null);
          }}
          className="text-sm text-fg-muted hover:text-fg"
        >
          ← Change email
        </button>
        <form onSubmit={handleVerify} className="card w-full max-w-sm space-y-4 p-6">
          <div>
            <p className="font-display text-xl text-fg">Verify your email</p>
            <p className="mt-1 text-sm text-fg-muted">
              We sent a 6-digit verification code to <span className="text-fg">{email}</span>. It expires in 5 minutes.
            </p>
          </div>

          <OtpInput value={code} onChange={setCode} disabled={submitting} />

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          {info && <p className="text-sm text-success">{info}</p>}

          <button type="submit" disabled={submitting || code.length !== 6} className="btn-primary w-full">
            {submitting ? "Verifying..." : "Verify and create account"}
          </button>

          <p className="text-center text-xs text-fg-subtle">
            Didn't get it?{" "}
            {cooldown > 0 ? (
              <span>Resend in {cooldown}s</span>
            ) : (
              <button type="button" onClick={handleResend} disabled={submitting} className="text-success hover:underline">
                Resend code
              </button>
            )}
          </p>
        </form>
      </main>
    );
  }

  return (
    <main data-circuit="narrow" className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 py-10">
      <Link href="/" className="text-sm text-fg-muted hover:text-fg">
        ← Back to home
      </Link>
      <form onSubmit={handleSubmit} className="card w-full max-w-sm space-y-4 p-6">
        <div>
          <p className="font-display text-xl text-fg">Create your account</p>
          <p className="mt-1 text-sm text-fg-muted">
            {requestedRole === "teacher"
              ? "An admin approves teacher accounts before you can sign in."
              : "Students can sign in right away - no approval needed."}
          </p>
        </div>

        <div>
          <p className="mb-1 block text-xs text-fg-muted">I am a</p>
          <div className="flex gap-3">
            {(["student", "teacher"] as const).map((r) => (
              <label
                key={r}
                className={`flex-1 cursor-pointer rounded-lg border px-3 py-2 text-center text-sm capitalize transition-colors ${requestedRole === r
                    ? "border-success/60 bg-success/10 text-success"
                    : "border-line/70 text-fg hover:border-line"
                  }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r}
                  checked={requestedRole === r}
                  onChange={() => setRequestedRole(r)}
                  className="sr-only"
                />
                {r}
              </label>
            ))}
          </div>
        </div>

        <GoogleButton mode="signup" role={requestedRole} onError={setError} />
        <OrDivider />

        <div>
          <label className="mb-1 block text-xs text-fg-muted" htmlFor="fullName">Full name</label>
          <input id="fullName" required autoComplete="name" maxLength={100} className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-fg-muted" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-fg-muted" htmlFor="password">Password</label>
          <PasswordInput
            id="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
          />
          <p className={`mt-1 text-xs ${strengthError ? "text-warn" : password ? "text-success" : "text-fg-subtle"}`}>
            {password ? strengthError ?? "Password meets the minimum strength requirement." : "At least 8 characters, including a number."}
          </p>
        </div>
        <div>
          <label className="mb-1 block text-xs text-fg-muted" htmlFor="confirmPassword">Confirm password</label>
          <PasswordInput
            id="confirmPassword"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
          />
          {mismatchError && <p className="mt-1 text-xs text-red-400">{mismatchError}</p>}
        </div>

        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

        <button type="submit" disabled={submitting || !!strengthError || !!mismatchError} className="btn-primary w-full">
          {submitting ? "Sending code..." : "Continue"}
        </button>

        <p className="text-center text-xs text-fg-subtle">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-success hover:underline">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
