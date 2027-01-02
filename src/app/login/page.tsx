import { busyHref, returnPath } from "@/lib/auth/return-path";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { Arrow } from "@/components/front/icons";
import { AuthShell } from "@/components/auth/auth-shell";
import { WipeToday } from "@/components/offline/keep-today";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; setup?: string; why?: string; next?: string }>;
}) {
  const session = await getSession();

  const { email, setup, why, next: rawNext } = await searchParams;
  const next = returnPath(rawNext);
  if (session.status === "ok") {
    redirect(next ?? "/dashboard");
  }

  // Not checked is not signed out: say so, or a blank form looks like a random logout.
  const notChecked = session.status === "unavailable" || why === "busy";
  const defaultEmail = typeof email === "string" && email.length < 200 ? email : undefined;

  return (
    <AuthShell
      title="Log in"
      subtitle="Use the email you were invited with."
      part="Your account"
      after={
        <ul className="f-ways">
          <li><a href="/forgot-password">Forgot password?<Arrow /></a></li>
          <li><a href="/waitlist">Not a student? Ask for a call<Arrow /></a></li>
          <li><a href="/app">Get the app<Arrow /></a></li>
        </ul>
      }
    >
      {setup === "done" ? (
        <p role="status" className="f-note">Password set. Log in to start.</p>
      ) : why === "elsewhere" ? (
        <p role="status" className="f-note">You were logged out here because your account was opened on another device. Log in again to carry on.</p>
      ) : notChecked ? (
        <div role="status" className="f-note">
          <p>We could not check your login just now. The problem is on our side. Wait a minute, then try again.</p>
          {/* A full load, so the login is checked again: when it is still good, this goes straight in. */}
          <a href={busyHref(next)}>Try again</a>
        </div>
      ) : null}
      <WipeToday />
      <LoginForm defaultEmail={defaultEmail} next={next} />
    </AuthShell>
  );
}
