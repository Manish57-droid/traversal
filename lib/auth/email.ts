import { OTP_TTL_SECS } from "./crypto";

// Server-only. Resend is called over its REST API with fetch - no SDK
// dependency, and the key never leaves the server.

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

async function sendEmail(opts: { to: string; subject: string; html: string; text: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) throw new Error("Email is not configured (RESEND_API_KEY / RESEND_FROM_EMAIL).");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [opts.to], subject: opts.subject, html: opts.html, text: opts.text }),
  });
  if (!res.ok) {
    // Log status only - never the key, never the OTP.
    console.error("Resend error", res.status, await res.text().catch(() => ""));
    throw new Error("Failed to send email.");
  }
}

// Table-based layout + inline styles + fluid width: renders in Gmail/Outlook/mobile.
function layout(opts: { preheader: string; title: string; intro: string; code?: string; footer: string }) {
  const minutes = Math.round(OTP_TTL_SECS / 60);
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(opts.title)}</title></head>
<body style="margin:0;padding:0;background:#f4f5f7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(opts.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">
<tr><td style="background:#0f172a;padding:20px 28px;"><span style="font-size:20px;font-weight:700;letter-spacing:.3px;color:#ffffff;">Traversal</span></td></tr>
<tr><td style="padding:28px;">
<h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#0f172a;">${esc(opts.title)}</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#475569;">${opts.intro}</p>
${opts.code
      ? `<div style="margin:0 0 20px;padding:18px 12px;background:#f1f5f9;border-radius:10px;text-align:center;">
<span style="font-family:'SFMono-Regular',Consolas,Menlo,monospace;font-size:34px;font-weight:700;letter-spacing:10px;color:#0f172a;">${esc(opts.code)}</span></div>
<p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">This code expires in <strong>${minutes} minutes</strong> and can be used once.</p>`
      : ""
    }
<p style="margin:0;padding-top:16px;border-top:1px solid #e5e7eb;font-size:13px;line-height:1.6;color:#64748b;">${opts.footer}</p>
</td></tr></table>
<p style="max-width:480px;margin:16px 0 0;font-size:12px;color:#94a3b8;text-align:center;">&copy; Traversal. Never share this code with anyone - we will never ask for it.</p>
</td></tr></table></body></html>`;
}

export async function sendSignupOtpEmail(to: string, name: string, code: string) {
  const minutes = Math.round(OTP_TTL_SECS / 60);
  await sendEmail({
    to,
    subject: `${code} is your Traversal verification code`,
    html: layout({
      preheader: `Your Traversal verification code is ${code}`,
      title: "Verify your email",
      intro: `Hi ${esc(name)}, welcome to Traversal! Enter this code to finish creating your account.`,
      code,
      footer: "If you didn't try to create a Traversal account, you can safely ignore this email - no account will be created.",
    }),
    text: `Hi ${name}, your Traversal verification code is ${code}. It expires in ${minutes} minutes. If you didn't request this, ignore this email.`,
  });
}

export async function sendResetOtpEmail(to: string, code: string) {
  const minutes = Math.round(OTP_TTL_SECS / 60);
  await sendEmail({
    to,
    subject: `${code} is your Traversal password reset code`,
    html: layout({
      preheader: `Your Traversal password reset code is ${code}`,
      title: "Reset your password",
      intro: "We received a request to reset the password for your Traversal account. Enter this code to continue.",
      code,
      footer: "If you didn't request a password reset, ignore this email - your password will not change. If you're worried someone else is trying to get in, sign in and change your password.",
    }),
    text: `Your Traversal password reset code is ${code}. It expires in ${minutes} minutes. If you didn't request this, ignore this email.`,
  });
}

/** Sent instead of an OTP when someone tries to register an email that already has an account. */
export async function sendAlreadyRegisteredEmail(to: string) {
  await sendEmail({
    to,
    subject: "You already have a Traversal account",
    html: layout({
      preheader: "Someone tried to create a Traversal account with this email",
      title: "You already have an account",
      intro: "Someone tried to create a new Traversal account with this email address, but one already exists. You can sign in, or use “Forgot password” on the sign-in page if you can't remember your password.",
      footer: "If this wasn't you, no action is needed - your account is unchanged.",
    }),
    text: "Someone tried to create a Traversal account with this email, but you already have one. Sign in, or use Forgot password if needed. If this wasn't you, no action is needed.",
  });
}
