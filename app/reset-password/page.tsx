import { redirect } from "next/navigation";

// The old standalone reset page let the code and new password be
// submitted together. Resetting now happens inside /forgot-password,
// after the server has verified the emailed code, so this URL has
// nothing of its own to offer - it can't be used to reach a
// "set password" form directly.
export default function ResetPasswordRedirect() {
  redirect("/forgot-password");
}
