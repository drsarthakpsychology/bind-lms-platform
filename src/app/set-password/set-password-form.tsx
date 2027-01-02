"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LinkProblem } from "@/components/auth/link-problem";
import { createClient } from "@/lib/supabase/client";
import { SecretBox } from "@/components/auth/secret-box";
import { checkNewPassword, MIN_PASSWORD_LENGTH } from "@/lib/auth/password-policy";

type State = "loading" | "ready" | "error" | "success";

/**
 * The set-your-password screen the invite/recovery link lands on. Supabase
 * redirects to this route with `#access_token=…&refresh_token=…&type=recovery`
 * after verifying the emailed token; this component establishes that session,
 * then lets the student pick a real password (replacing the throwaway one the
 * importer created). The token is unique per account and expires (Supabase
 * recovery TTL), so the "it expires" copy is true.
 */
export function SetPasswordForm() {
  const router = useRouter();
  const supabase = createClient();
  const [state, setState] = useState<State>("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const hash = window.location.hash;
      const params = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : "");
      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");
      const type = params.get("type");

      if (type !== "recovery" || !access_token || !refresh_token) {
        if (!cancelled) setState("error");
        return;
      }

      const { data, error } = await supabase.auth.setSession({ access_token, refresh_token });
      if (cancelled) return;
      if (error || !data.user) {
        setState("error");
        return;
      }
      setEmail(data.user.email ?? "");
      setState("ready");
      // Clear the tokens from the URL so a refresh doesn't re-trigger.
      window.history.replaceState(null, "", window.location.pathname);
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // The same rule as the setup link (/setup).
    const weak = checkNewPassword(password);
    if (weak) {
      setError(weak);
      return;
    }
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    setState("success");
    // This link signs the browser in without the app's own sign-in cookie, so
    // /dashboard would bounce straight to the sign-in page with no word of
    // why. Sign this link out and send them to sign in with the new password.
    await supabase.auth.signOut().catch(() => undefined);
    router.replace(`/login?setup=done&email=${encodeURIComponent(email)}`);
  }

  if (state === "loading") return <p role="status">Checking your link\u2026</p>;
  if (state === "error") return <LinkProblem reason="This link has expired or doesn't work." />;
  if (state === "success") return <p role="status" className="f-note">Password set. You can log in now.</p>;

  return (
    <form onSubmit={submit} className="f-form">
      <p>Set the password for <b>{email}</b>.</p>
      <SecretBox label="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={MIN_PASSWORD_LENGTH} autoFocus placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} />
      {error ? <p role="alert" className="f-fault">{error}</p> : null}
      <button type="submit" disabled={busy} className="btn btn-blue">{busy ? "Saving\u2026" : "Set password"}</button>
    </form>
  );
}
