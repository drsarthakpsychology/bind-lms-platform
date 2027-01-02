"use client";

import { useEffect, useActionState, useRef } from "react";
import Script from "next/script";
import { login, type LoginState } from "@/lib/auth/actions";
import { notSentMessage } from "@/lib/auth/not-sent";
import { trackEvent } from "@/lib/analytics";

import { SecretBox } from "@/components/auth/secret-box";

/** `password`: only after a send that did not come back, to put it back in its box. It never leaves this page. */
type FormState = LoginState & { password?: string };
const initialState: FormState = { error: null };

async function send(prev: FormState, formData: FormData): Promise<FormState> {
  try {
    return await login({ error: prev.error }, formData);
  } catch (e) {
    return { error: notSentMessage(e, "Could not log in."), email: String(formData.get("email") ?? ""), password: String(formData.get("password") ?? "") };
  }
}

// Cloudflare Turnstile: renders a "prove you're human" widget on login.
// The site key is public (safe to expose). Server-side verification happens in
// the login action using the secret key (NEXT_PUBLIC vs private).
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type TurnstileApi = {
  render: (el: HTMLElement, opts: { sitekey: string; callback: (token: string) => void; "expired-callback"?: () => void }) => string;
  reset: (id?: string) => void;
};
const turnstileApi = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

export function LoginForm({ defaultEmail, next }: { defaultEmail?: string; /** The page to open after logging in. */ next?: string | null } = {}) {
  const [state, formAction, pending] = useActionState(send, initialState);
  const turnstileRef = useRef<HTMLInputElement>(null);
  const widgetBox = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const prevError = useRef(state.error);
  const passwordRef = useRef<HTMLInputElement>(null);

  // The script loads with render=explicit, so the widget has to be drawn by
  // hand (a function in a data- attribute is dropped by React, and the box
  // never appeared: with keys set, nobody could sign in).
  function drawTurnstile() {
    const api = turnstileApi();
    if (!api || !widgetBox.current || widgetId.current || !TURNSTILE_SITE_KEY) return;
    widgetId.current = api.render(widgetBox.current, {
      sitekey: TURNSTILE_SITE_KEY,
      callback: (token) => {
        if (turnstileRef.current) turnstileRef.current.value = token;
      },
      "expired-callback": () => {
        if (turnstileRef.current) turnstileRef.current.value = "";
      },
    });
  }

  // Login volume + failure rate without touching credentials. No email or any
  // PII is sent, only that an attempt happened and whether it failed.
  useEffect(() => {
    if (prevError.current === state.error) return;
    prevError.current = state.error;
    if (state.error) trackEvent("login_failed");
    // Wrong email or password: put the cursor back in the password box, ready to retype.
    if (state.error === "Incorrect email or password.") passwordRef.current?.focus();
    // A check token works once: after a failed try, ask for a fresh one.
    if (state.error && widgetId.current) {
      if (turnstileRef.current) turnstileRef.current.value = "";
      turnstileApi()?.reset(widgetId.current);
    }
  }, [state.error]);

  // React empties a form after its action. Nothing was wrong with this password, so it goes back.
  useEffect(() => {
    if (state.password && passwordRef.current) passwordRef.current.value = state.password;
  }, [state]);

  // Which boxes the error is about; other failures (too many tries, human check) are about none.
  const credentialError =
    state.error === "Incorrect email or password." ||
    state.error === "Enter your email and password.";

  return (
    <form action={formAction} onSubmit={() => trackEvent("login_attempt")} className="f-form">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      {/* Read out by screen readers the moment a login fails. */}
      {state.error ? (
        <p role="alert" id="login-error" className="f-fault">
          {state.error === "Incorrect email or password." ? "That email or password is not right. Try again." : state.error}
        </p>
      ) : null}
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          defaultValue={state.email ?? defaultEmail}
          aria-invalid={credentialError || undefined}
          aria-describedby={credentialError ? "login-error" : undefined}
        />
      </div>
      <SecretBox
        label="Password"
        ref={passwordRef}
        name="password"
        autoComplete="current-password"
        required
        aria-invalid={credentialError || undefined}
        aria-describedby={credentialError ? "login-error" : undefined}
      />

      {TURNSTILE_SITE_KEY ? (
        <div className="f-wait">
          <input ref={turnstileRef} type="hidden" name="cf-turnstile-response" />
          <div ref={widgetBox} />
        </div>
      ) : null}

      <button type="submit" className="btn btn-blue" disabled={pending}>{pending ? "Logging in\u2026" : "Log in"}</button>

      {/* Turnstile script (loaded only when a site key is configured). */}
      {TURNSTILE_SITE_KEY ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={drawTurnstile}
        />
      ) : null}
    </form>
  );
}
