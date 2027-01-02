"use client";

import { useActionState, useEffect, useRef } from "react";
import { Arrow } from "@/components/front/icons";
import { notSentMessage } from "@/lib/auth/not-sent";
import { askForgot, type ForgotState } from "./actions";
import { NO_MAIL, NOT_FULL, ON_ITS_WAY, TOO_MANY } from "./words";

type Shown = ForgotState & { fault?: string };

async function send(prev: Shown, form: FormData): Promise<Shown> {
  try {
    return await askForgot({ said: prev.said }, form);
  } catch (e) {
    return { said: "not-sent", fault: notSentMessage(e, "Could not send."), email: String(form.get("email") ?? "") };
  }
}

export function ForgotForm({ whatsapp, defaultEmail }: { whatsapp: string; defaultEmail?: string }) {
  const [state, action, pending] = useActionState(send, { said: null } as Shown);
  const done = useRef<HTMLParagraphElement>(null);
  const over = state.said === "sent" || state.said === "no-mail";
  useEffect(() => {
    if (over) done.current?.focus();
  }, [over]);

  const ways = (
    <ul className="f-ways">
      {state.said === "no-mail" ? null : <li><a href={whatsapp} target="_blank" rel="noopener">No email? Write on WhatsApp<Arrow /></a></li>}
      <li><a href="/login">Log in<Arrow /></a></li>
    </ul>
  );
  if (over) {
    return (
      <>
        <p ref={done} role="status" tabIndex={-1} className="f-big">{state.said === "sent" ? ON_ITS_WAY : NO_MAIL}</p>
        {state.said === "sent" ? <p>It works once, for 3 days.</p> : <a className="btn btn-lime f-go" href={whatsapp} target="_blank" rel="noopener">Write on WhatsApp</a>}
        {ways}
      </>
    );
  }
  const fault = state.said === "not-full" ? NOT_FULL : state.said === "too-many" ? TOO_MANY : state.fault;
  return (
    <>
    <form action={action} className="f-form" noValidate>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="send" placeholder="you@example.com" defaultValue={state.email ?? defaultEmail} aria-invalid={state.said === "not-full" || undefined} aria-describedby={fault ? "forgot-fault" : undefined} />
      </div>
      {fault ? <p id="forgot-fault" role="alert" className="f-fault">{fault}</p> : null}
      <button type="submit" className="btn btn-blue" disabled={pending}>{pending ? "Sending\u2026" : "Send me a link"}</button>
    </form>
    {ways}
    </>
  );
}
