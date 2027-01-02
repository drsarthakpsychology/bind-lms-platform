"use client";

import * as React from "react";
import { useActionState } from "react";
import { completeSetup, type SetupState } from "./actions";
import { notSentMessage } from "@/lib/auth/not-sent";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/password-policy";
import { SecretBox } from "@/components/auth/secret-box";

const initial: SetupState = { error: null };

async function send(prev: SetupState, formData: FormData): Promise<SetupState> {
  try {
    return await completeSetup(prev, formData);
  } catch (e) {
    return { error: notSentMessage(e, "Could not save your password.") };
  }
}

export function SetupForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState(send, initial);
  const [pw, setPw] = React.useState("");
  const long = pw.length >= MIN_PASSWORD_LENGTH;

  return (
    <form action={action} className="f-form">
      <input type="hidden" name="token" value={token} />
      {/* Lets password managers save the login against the right email. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <div>
        <SecretBox label="New password" name="password" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} value={pw} onChange={(e) => setPw(e.target.value)} aria-describedby="password-help" />
        <p id="password-help" className="f-help">{long ? "Long enough" : `At least ${MIN_PASSWORD_LENGTH} characters. Three random words work well.`}</p>
      </div>
      {/* One box: Show lets the student read it. */}
      <input type="hidden" name="confirm" value={pw} />
      {state.error ? <p role="alert" className="f-fault">{state.error}</p> : null}
      <button type="submit" className="btn btn-blue" disabled={pending}>{pending ? "Saving\u2026" : "Save password"}</button>
    </form>
  );
}
