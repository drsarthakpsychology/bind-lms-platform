import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/server";
import { hashSetupToken } from "@/lib/auth/roster";
import { LINK_NOT_CHECKED } from "@/lib/auth/setup";
import { AuthShell } from "@/components/auth/auth-shell";
import { LinkProblem } from "@/components/auth/link-problem";
import { SetupForm } from "./setup-form";
import { nowMs } from "@/lib/crm/people";

export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Set up your account" };
export const dynamic = "force-dynamic";

/**
 * /setup?t=…: the page a one-time setup link opens. Opening it only CHECKS
 * the link (read-only); the password form's submit is what uses it up.
 */
export default async function SetupPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const token = typeof t === "string" && t.length < 200 ? t : "";

  let email: string | null = null;
  let problem: string | null = token ? null : "This link is missing its code.";
  if (token) {
    const admin = createAdminClient();
    const { data: row, error } = await admin
      .from("account_setup_tokens")
      .select("email, expires_at, used_at, revoked_at")
      .eq("token_hash", hashSetupToken(token))
      .maybeSingle();
    if (error) {
      console.error("setup: the link could not be read:", error.message);
      return (
        <AuthShell path="/setup" title="Could not check your link" subtitle="Your link is not used up." part="Try again">
          <p role="alert" className="f-big">{LINK_NOT_CHECKED}</p>
          <a className="btn btn-blue f-go" href={`/setup?t=${encodeURIComponent(token)}`}>Try again</a>
        </AuthShell>
      );
    }
    if (!row) problem = "We don't recognise this link.";
    else if (row.used_at) problem = "This link has already been used. If that was you, just log in.";
    else if (row.revoked_at) problem = "A newer link was sent, so this one no longer works. Use the latest one.";
    else if (new Date(row.expires_at as string).getTime() < nowMs()) problem = "This link has expired.";
    else email = row.email as string;
  }

  return (
    <AuthShell
      path="/setup"
      part={problem ? "What now?" : "New password"}
      title={problem ? "Link not working" : "Set your password"}
      subtitle={problem ? "Easy to fix." : `For ${email}. You'll use it every time you log in.`}
    >
      {problem ? (
        <LinkProblem reason={problem} />
      ) : (
        <SetupForm token={token} email={email ?? ""} />
      )}
    </AuthShell>
  );
}
