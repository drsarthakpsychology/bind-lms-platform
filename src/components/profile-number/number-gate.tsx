"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, MessageCircle, QrCode } from "lucide-react";
import { toast } from "sonner";

import { fieldClass, labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import { logout } from "@/lib/auth/actions";
import { useBodyScrollLock } from "@/lib/hooks/use-visual-viewport";
import { continueWithNumber, hideWithReason } from "@/lib/profile-number/actions";
import { NUMBER_LINE, type NumberWhy } from "@/lib/profile-number/rules";
import { STEP_COOKIE } from "@/lib/profile-photo/rules";
import { cn } from "@/lib/utils";

/**
 * The page about the student's own number, in place of the page behind it. It
 * goes away with Continue (the number as it stands here is kept, and that they
 * know their team sees it), or with a reason why the team should not have it. Marking attendance, help and sign out work.
 */
export function NumberGate({ why, number, hidden, opd = true, whatsappHref }: { why: NumberWhy; number: string | null; /** The admin hid it from the team. */ hidden: boolean; /** False: they only watch lectures, so they have no team. */ opd?: boolean; whatsappHref: string }) {
  const router = useRouter();
  useBodyScrollLock(true);
  const [value, setValue] = React.useState(number ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);
  const [going, start] = React.useTransition();
  const box = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    box.current?.focus({ preventScroll: true });
    document.cookie = `${STEP_COOKIE}=1; path=/; SameSite=Lax`;
    return () => {
      document.cookie = `${STEP_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
    };
  }, []);
  // The page covers everything, so Tab stays inside it.
  const keepTabInside = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const stops = [...e.currentTarget.querySelectorAll<HTMLElement>("button, a[href], input, textarea")].filter((el) => !el.hasAttribute("disabled"));
    const edge = e.shiftKey ? stops[0] : stops[stops.length - 1];
    if (!edge || (document.activeElement !== edge && !(document.activeElement === box.current && e.shiftKey))) return;
    e.preventDefault();
    (e.shiftKey ? stops[stops.length - 1] : stops[0]).focus();
  };
  const team = opd && !hidden;
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (going) return;
    setError(null);
    start(async () => {
      const r = await continueWithNumber(value, team).catch(() => ({ error: "Could not reach the server. Try again." }));
      if (r.error) return setError(r.error);
      setDone(true);
      router.refresh();
    });
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-stretch justify-center bg-background md:items-center md:bg-foreground/50 md:p-6" role="dialog" aria-modal="true" aria-labelledby="number-title" data-testid="number-gate" onKeyDown={keepTabInside}>
      <div ref={box} tabIndex={-1} className="flex max-h-[100dvh] w-full min-w-0 flex-col gap-6 overflow-y-auto bg-background px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] outline-hidden md:max-h-[92vh] md:max-w-md md:rounded-[var(--ds-radius)] md:border-[1.5px] md:border-[var(--ds-card-line)] md:px-8 md:pt-8">
        <header className="flex min-w-0 flex-col gap-2">
          <h1 id="number-title" className="type-h1">
            {why === "missing" ? "Add your mobile number" : "Is this still your number?"}
          </h1>
          <p className="type-body text-muted-foreground">{team ? NUMBER_LINE : "So that Kavya and the VIBHA team can reach you. Other students do not see it."}</p>
        </header>
        <form onSubmit={go} noValidate className="flex min-w-0 flex-col gap-4">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="own-number" className={labelClass}>
              Mobile number with WhatsApp
            </label>
            <input id="own-number" type="tel" inputMode="tel" autoComplete="tel" value={value} onChange={(e) => (setValue(e.target.value), setError(null))} aria-invalid={error ? true : undefined} aria-describedby={error ? "own-number-error" : "own-number-help"} className={fieldClass} />
            {error ? (
              <p id="own-number-error" role="alert" className="type-small font-semibold text-status-alert-fg">
                {error}
              </p>
            ) : (
              <p id="own-number-help" className="type-small text-muted-foreground">
                Outside India? Begin with + and the country code.
              </p>
            )}
          </div>
          <button type="submit" disabled={going || done || !value.trim()} aria-busy={going || undefined} className={cn(primaryButton, "w-full")}>
            {going || done ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null} Continue
          </button>
        </form>
        {team ? <TellKavya number={value} onDone={() => router.refresh()} /> : null}
        <footer className="mt-auto flex min-w-0 flex-wrap items-center gap-x-5 border-t border-[var(--ds-hairline)] pt-3">
          {/* Plain links: these open as fresh pages, outside this step. */}
          <a className={textButton} href="/attendance/scan">
            <QrCode aria-hidden /> Mark attendance
          </a>
          <a className={textButton} href={whatsappHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden /> Get help
          </a>
          <form action={logout}>
            <button type="submit" className={textButton}>
              <LogOut aria-hidden /> Sign out
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}

/** A reason instead: the number is hidden from the team at once, Kavya reads why and decides later, and they go on. */
function TellKavya({ number, onDone }: { number: string; onDone: () => void }) {
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [going, start] = React.useTransition();
  /** The same for every try, so a lost answer never sends it twice. */
  const key = React.useRef<string | null>(null);
  if (!open)
    return (
      <p className="type-small text-muted-foreground">
        Is there a reason why your team should not have it?{" "}
        <button type="button" onClick={() => setOpen(true)} className={textButton}>
          Tell Kavya
        </button>
      </p>
    );
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (going || !text.trim()) return;
    setError(null);
    start(async () => {
      key.current ??= crypto.randomUUID();
      const r = await hideWithReason(number, text, key.current).catch(() => ({ error: "Could not reach the server. Try again." }));
      if (r.error) return setError(r.error);
      toast.success("Sent. Your team does not see your number.");
      onDone();
    });
  };
  return (
    <form onSubmit={send} className="flex min-w-0 flex-col gap-2">
      <label htmlFor="number-reason" className={labelClass}>
        Why should your team not have it?
      </label>
      <textarea id="number-reason" rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} autoFocus className={fieldClass} />
      <p className="type-small text-muted-foreground">Only Kavya and the VIBHA team read this. Your number is hidden from your team at once.</p>
      {error ? (
        <p role="alert" className="type-small font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={going || !text.trim()} className={cn(quietButton, "self-start")}>
        {going ? "Sending" : "Hide it and go on"}
      </button>
    </form>
  );
}
