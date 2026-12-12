"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { passwordStrengthError } from "@/lib/passwordStrength";
import PasswordInput from "@/components/PasswordInput";
import OtpInput from "@/components/auth/OtpInput";
import { useCountdown } from "@/components/auth/useCountdown";

type Result = { ok: boolean; data: { error?: string; cooldown?: number; retryAfter?: number; resetToken?: string } };

async function post(path: string, body: unknown): Promise<Result> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

// Whole reset flow lives on this page, in memory: email -> code -> new
// password. The reset token returned by the server after the code
// verifies is held only in React state (never in the URL or storage),
// and the server re-validates it - single use, 10 minutes - on submit.
// /reset-password just redirects here, so it can't be used to skip the code.
export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code" | "password" | "done">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, startCooldown] = useCountdown();

  const strengthError = newPassword ? passwordStrengthError(newPassword) : null;
  const mismatchError = confirmPassword && newPassword !== confirmPassword ? "Passwords do not match." : null;

  async function sendCode(): Promise<boolean> {
    const { ok, data } = await post("/api/auth/password/send-otp", { email });
    if (!ok) {
      if (data.retryAfter) startCooldown(data.retryAfter);
      setError(data.error ?? "Something went wrong. Please try again.");
      return false;
    }
    startCooldown(data.cooldown ?? 60);
    return true;
  }

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const sent = await sendCode();
    setSubmitting(false);
    if (sent) {
      setCode("");
      setStep("code");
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
      setInfo("If an account exists, a new code has been sent.");
    }
  }

  async function handleVerify() {
    if (code.length !== 6 || submitting) return;
    setError(null);
    setSubmitting(true);
    const { ok, data } = await post("/api/auth/password/verify-otp", { email, code });
    setSubmitting(false);
    if (!ok || !data.resetToken) {
      setCode("");
      setError(data.error ?? "Verification failed. Please try again.");
      return;
    }
    setResetToken(data.resetToken);
    setStep("password");
  }

  useEffect(() => {
    if (step === "code" && code.length === 6) void handleVerify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (strengthError || mismatchError) {
      setError(strengthError ?? mismatchError);
      return;
    }
    setSubmitting(true);
    const { ok, data } = await post("/api/auth/password/reset", { email, resetToken, newPassword });
    setSubmitting(false);
    if (!ok) {
      setError(data.error ?? "Something went wrong. Please try again.");
      if (data.error?.includes("start again")) {
        setStep("email");
        setResetToken("");
      }
      return;
    }
    setStep("done");
    setTimeout(() => router.push("/sign-in"), 2500);
  }

  const back =
    step === "email" || step === "done" ? (
      <Link href="/sign-in" className="text-sm text-fg-muted hover:text-fg">← Back to sign in</Link>
    ) : (
      <button
        type="button"
        onClick={() => {
          setStep("email");
          setError(null);
          setInfo(null);
          setResetToken("");
        }}
        className="text-sm text-fg-muted hover:text-fg"
      >
        ← Start over
      </button>
    );

  return (
    <main data-circuit="narrow" className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
      {back}

      {step === "email" && (
        <form onSubmit={handleEmail} className="card w-full max-w-sm space-y-4 p-6">
          <div>
            <p className="font-display text-xl text-fg">Forgot password</p>
            <p className="mt-1 text-sm text-fg-muted">We'll email you a 6-digit verification code to reset your password.</p>
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-muted" htmlFor="email">Email</label>
            <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Sending..." : "Send code"}
          </button>
        </form>
      )}

      {step === "code" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleVerify();
          }}
          className="card w-full max-w-sm space-y-4 p-6"
        >
          <div>
            <p className="font-display text-xl text-fg">Enter your code</p>
            <p className="mt-1 text-sm text-fg-muted">
              If an account exists for <span className="text-fg">{email}</span>, we sent a 6-digit code. It expires in 5 minutes.
            </p>
          </div>
          <OtpInput value={code} onChange={setCode} disabled={submitting} />
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          {info && <p className="text-sm text-success">{info}</p>}
          <button type="submit" disabled={submitting || code.length !== 6} className="btn-primary w-full">
            {submitting ? "Verifying..." : "Verify code"}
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
      )}

      {step === "password" && (
        <form onSubmit={handleReset} className="card w-full max-w-sm space-y-4 p-6">
          <div>
            <p className="font-display text-xl text-fg">Set a new password</p>
            <p className="mt-1 text-sm text-fg-muted">Code verified. Choose a new password for your account.</p>
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-muted" htmlFor="newPassword">New password</label>
            <PasswordInput id="newPassword" required autoComplete="new-password" value={newPassword} onChange={setNewPassword} />
            <p className={`mt-1 text-xs ${strengthError ? "text-warn" : newPassword ? "text-success" : "text-fg-subtle"}`}>
              {newPassword ? strengthError ?? "Password meets the minimum strength requirement." : "At least 8 characters, including a number."}
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-muted" htmlFor="confirmPassword">Confirm new password</label>
            <PasswordInput id="confirmPassword" required autoComplete="new-password" value={confirmPassword} onChange={setConfirmPassword} />
            {mismatchError && <p className="mt-1 text-xs text-red-400">{mismatchError}</p>}
          </div>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          <button type="submit" disabled={submitting || !!strengthError || !!mismatchError} className="btn-primary w-full">
            {submitting ? "Resetting..." : "Reset password"}
          </button>
        </form>
      )}

      {step === "done" && (
        <div className="card w-full max-w-sm space-y-4 p-6 text-center">
          <p className="font-display text-xl text-fg">Password updated</p>
          <p className="text-sm text-fg-muted">Your password was changed. Redirecting you to sign in…</p>
          <Link href="/sign-in" className="btn-primary inline-flex">Go to sign in</Link>
        </div>
      )}
    </main>
  );
}
